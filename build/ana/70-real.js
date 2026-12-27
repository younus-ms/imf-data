
/* ============================================================================
   Section 7 — Real values and purchasing power (66–71)
   ========================================================================== */
sec("real", "القيم الحقيقية والقوة الشرائية", "Real values and purchasing power");

ana({ sec: "real", inds: ["FX", "CPI_IX"],
  t: ["سعر الصرف الحقيقي: الجنيه مقابل سبع عملات", "The real exchange rate: the pound against seven currencies"],
  s: ["هل انخفاض الجنيه الاسمي كان أكبر من فرق الأسعار مع الشركاء؟", "Was the pound's nominal fall bigger than the price gap with its partners?"],
  ex: { what: ["بياخد سعر الصرف الاسمي للجنيه مقابل كل عملة من السبع، ويقسمه على نسبة الأسعار بين مصر والدولة دي، فبيطلع سعر صرف حقيقي، ويقيس تغيره من 2015 لآخر سنة مشتركة.",
               "It takes the pound's nominal rate against each of the seven currencies, divides by the price ratio between Egypt and that country to get a real rate, and measures its change from 2015 to the latest shared year."],
        ana: ["زي ما تقارن سعر كيلو الطماطم في مصر بثمنه في بلد تاني بعد ما تحسب فرق العملة وفرق الأسعار: لو غلا بالعملة الأجنبية بس ما غلاش حقيقياً، يبقى فرق الأسعار هو اللي عمل الشغل.",
              "Like comparing a kilo of tomatoes in Egypt with its price abroad after adjusting for the exchange rate and price levels: if it looks dearer in foreign currency but not in real terms, the price gap did the work."],
        why: ["السعر الاسمي لوحده بيضلّل: كل انخفاض في الجنيه مش معناه إن الصادرات بقت أرخص حقيقياً. الفرق بين الاسمي والحقيقي هو اللي بيحدد أثر الانخفاض على التجارة.",
              "The nominal rate alone misleads: not every fall in the pound makes exports cheaper in real terms. The gap between nominal and real is what decides the trade effect."] },
  run: function () {
    var t0 = 2015, t1 = 9999;
    CTC.forEach(function (c) {
      var a = latest("CPI_IX", c), b = latest("FX", c);
      if (a && a.y < t1) t1 = a.y;
      if (b && b.y < t1) t1 = b.y;
    });
    if (t1 <= t0) return none("لا توجد سنوات مشتركة كافية.", "No shared years to compare.");
    var rows = [], vals = [];
    CTC.forEach(function (c) {
      if (c === "EGY") return;
      var e0 = val("FX", "EGY", t0) / val("FX", c, t0), e1 = val("FX", "EGY", t1) / val("FX", c, t1);
      var p0 = val("CPI_IX", "EGY", t0) / val("CPI_IX", c, t0), p1 = val("CPI_IX", "EGY", t1) / val("CPI_IX", c, t1);
      if (!e0 || !e1 || !p0 || !p1) return;
      var R0 = e0 / p0, R1 = e1 / p1;
      var real = (R1 / R0 - 1) * 100;
      rows.push({ cty: c, nominal: (e1 / e0 - 1) * 100, real: real });
      vals.push(real);
    });
    if (vals.length < 3) return none("البيانات المشتركة أقل من ثلاث دول.", "Fewer than three partners share the window.");
    var med = median(vals);
    var down = rows.filter(function (r) { return r.real > 0; }).length;
    var worst = rows.slice().sort(function (a, b) { return b.real - a.real; })[0];
    var best = rows.slice().sort(function (a, b) { return a.real - b.real; })[0];
    var nomEGP = (val("FX", "EGY", t1) / val("FX", "EGY", t0) - 1) * 100;
    var mid = rows.slice().sort(function (a, b) { return Math.abs(a.real - med) - Math.abs(b.real - med); })[0];
    var e0m = val("FX", "EGY", t0) / val("FX", mid.cty, t0), e1m = val("FX", "EGY", t1) / val("FX", mid.cty, t1);
    var p0m = val("CPI_IX", "EGY", t0) / val("CPI_IX", mid.cty, t0), p1m = val("CPI_IX", "EGY", t1) / val("CPI_IX", mid.cty, t1);
    return {
      html: figs([[t("سعر الدولار بالجنيه، اسمي", "The dollar's price in pounds, nominal"), sgn(nomEGP, 0), "%", t0 + "→" + t1],
                  [t("الوسيط الحقيقي مقابل السبع", "Median real change vs the seven"), sgn(med, 1), "%", vals.length + " " + t("عملة", "currencies")],
                  [t("عملات رخص معاها الجنيه حقيقياً", "Partners where the pound fell in real terms"), String(down) + " / " + rows.length, t("دولة", "countries"), t("الباقي غلا حقيقياً", "the rest got dearer")],
                  [t("أوسع رخص حقيقي", "Widest real fall"), esc(cname(worst.cty)), "", sgn(worst.real, 1) + "%"]]) +
        svgBars(rows.slice().sort(function (a, b) { return b.real - a.real; }).map(function (r) {
          return { label: cname(r.cty), v: r.real, year: t1, color: r.real > 0 ? COLORS[5] : COLORS[0] };
        }), { dec: 1, aria: t("تغير سعر الصرف الحقيقي", "Real exchange rate change") }) +
        cap(t("القيمة الموجبة معناها إن الجنيه رخص حقيقياً مقابل الدولة دي: أسعارنا غلت أكتر من أسعارها بما يزيد عن انخفاض العملة. السلبية معناها إن الجنيه غلا حقيقياً. الحساب من " + t0 + " لـ" + t1 + ".",
              "A positive value means the pound fell in real terms against that country: our prices rose by more than theirs beyond the currency move. A negative value means a real appreciation. The window is " + t0 + " to " + t1 + ".")),
      f: "R(j) = (FX_EGY / FX_j) ÷ (CPI_EGY / CPI_j)\nreal change = R(" + t1 + ") ÷ R(" + t0 + ") − 1\n" + mid.cty + ": R(" + t0 + ") = " + fmt0(e0m / p0m, 4) + "  R(" + t1 + ") = " + fmt0(e1m / p1m, 4) + "  → " + sgn(mid.real, 1) + "%\nmedian over " + vals.length + " = " + sgn(med, 2) + "%",
      as: t("مؤشر أسعار كل دولة بيستخدم سنة أساس مختلفة، والنسبة بين سنتين بتشيل أثر الأساس. الحساب ثنائي مع كل شريك على حدة، والوسيط مش مرجّح بحجم التجارة لأن أوزان التجارة مش في اللقطة.",
            "Each country's price index uses a different base year, and the two-year ratio removes the base. Each partner is computed bilaterally, and the median is not trade-weighted because trade weights are not in the snapshot."),
      cn: t("سعر الدولار بالجنيه زاد " + fmt0(nomEGP, 0) + "% بين " + t0 + " و" + t1 + "، لكن مقابل السبع عملات كان التغير الحقيقي الوسيط " + sgn(med, 1) + "%، والجنيه رخص حقيقياً مقابل " + down + " عملات من " + rows.length + ". يعني جزء كبير من الحركة الاسمية كان تعويضاً عن فرق التضخم، مش رخصاً حقيقياً للاقتصاد. النافذة تنتهي " + t1 + " لأن مؤشر أسعار السودان يقف عندها.",
            "The dollar's price in pounds rose " + fmt0(nomEGP, 0) + "% between " + t0 + " and " + t1 + ", but the median real change against the seven currencies was " + sgn(med, 1) + "%, and the pound fell in real terms against " + down + " of " + rows.length + ". A large part of the nominal move was offsetting the inflation gap rather than making the economy cheaper. The window ends in " + t1 + " because Sudan's price index stops there.")
    };
  }});

ana({ sec: "real", inds: ["CPI_IX", "CPI_INFL"],
  t: ["الأسعار اتضاعفت كام مرة وإمتى", "How many times prices multiplied, and when they doubled"],
  s: ["من مؤشر الأسعار نفسه: المضاعفة الكلية، والمعدل السنوي اللي بتعنيه، وسنين المضاعفة.", "From the price index itself: the total multiple, the annual rate it implies, and the years a doubling took."],
  ex: { what: ["بيقسم مؤشر أسعار المستهلك في آخر سنة على أول سنة، ويطلع المضاعفة، ويحولها لمعدل سنوي مركب، ويدور على أول سنة وصل فيها المؤشر لضعف مستوى البداية.",
               "It divides the consumer price index in the last year by the first year, gets the multiple, converts it to a compound annual rate, and finds the first year the index reached twice its starting level."],
        ana: ["زي ما تقول إن فاتورة الشهر اللي بتدفعه بقت 4 أضعاف اللي كانت من 15 سنة، وإنها اتضاعفت في أول 8 سنين منهم.",
              "Like saying the monthly bill you pay is now four times what it was fifteen years ago, and that it doubled in the first eight of them."],
        why: ["المضاعفة رقم بيحس بيه الناس أكتر من نسبة سنوية، وسنين المضاعفة بيقولوا هل التضخم كان متسارع ولا ثابت.",
              "A multiple is the number people feel more than an annual percentage, and the years a doubling took say whether inflation was accelerating or steady."] },
  run: function () {
    var ys = mYears("CPI_IX", "EGY");
    if (ys.length < 5) return none("لا توجد سنوات كافية.", "Not enough years.");
    var y0 = ys[0], y1 = ys[ys.length - 1];
    var v0 = val("CPI_IX", "EGY", y0), v1 = val("CPI_IX", "EGY", y1);
    var mult = v1 / v0, n = y1 - y0, r = cagr(v0, v1, n);
    var dy = null;
    for (var i = 0; i < ys.length; i++) if (val("CPI_IX", "EGY", ys[i]) >= 2 * v0) { dy = ys[i]; break; }
    var dbl = r ? Math.log(2) / Math.log(1 + r) : null;
    var avgPub = winAvg("CPI_INFL", "EGY", y0, y1);
    return {
      html: figs([[t("المؤشر " + y0, "Index " + y0), fmt0(v0, 1), t("نقطة", "points"), P("CPI_IX", y0)],
                  [t("المؤشر " + y1, "Index " + y1), fmt0(v1, 1), t("نقطة", "points"), P("CPI_IX", y1)],
                  [t("المضاعفة", "Multiple"), fmt0(mult, 2), "×", n + " " + t("سنة", "years")],
                  [t("المعدل السنوي اللي بتعنيه", "Annual rate it implies"), fmt0(r * 100, 1), "%", t("مركب", "compound")],
                  [t("سنة أول مضاعفة", "First doubling"), dy ? String(dy) : "—", dy ? (dy - y0) + " " + t("سنة", "years") : "", dy ? t("من " + y0, "from " + y0) : ""],
                  [t("متوسط التضخم المنشور", "Published average inflation"), fmt0(avgPub.avg, 1), "%", avgPub.n + " " + t("سنة", "years")]]),
      f: "multiple = CPI_IX(" + y1 + ") ÷ CPI_IX(" + y0 + ") = " + fmt0(v1, 1) + " ÷ " + fmt0(v0, 1) + " = " + fmt0(mult, 3) + "×\nrate = " + fmt0(mult, 3) + "^(1/" + n + ") − 1 = " + fmt0(r * 100, 2) + "% a year\ndoubling at that rate = ln2 ÷ ln(1 + r) = " + fmt0(dbl, 1) + " years",
      as: t("المؤشر بيسجل مستوى الأسعار بسلة ثابتة نسبياً، والمقارنة بين سنتين من نفس السلسلة، فسنة الأساس مش مؤثرة. المتوسط المنشور محسوب من سلسلة التضخم، ومش لازم يساوي المعدل المركب بالضبط.",
            "The index records the price level of a broadly fixed basket, and the comparison uses two years of the same series, so the base year does not matter. The published average comes from the inflation series and need not equal the compound rate exactly."),
      cn: t("الأسعار بقت " + fmt0(mult, 2) + " ضعف بين " + y0 + " و" + y1 + "، يعني " + fmt0(r * 100, 1) + "% في السنة مركّب" + (dy ? "، والمضاعفة الأولى حصلت سنة " + dy + " بعد " + (dy - y0) + " سنة" : "") + ". بمعدل زي ده، أي دخل ثابت بالجنيه بيفقد نص قيمته كل " + fmt0(dbl, 1) + " سنة.",
            "Prices became " + fmt0(mult, 2) + " times what they were between " + y0 + " and " + y1 + ", which is " + fmt0(r * 100, 1) + "% a year compounded" + (dy ? ", and the first doubling came in " + dy + ", " + (dy - y0) + " years in" : "") + ". At that rate any fixed pound income loses half its value every " + fmt0(dbl, 1) + " years.")
    };
  }});

ana({ sec: "real", inds: ["CPI_INFL"],
  t: ["تقلب التضخم: نافذة 2011–2017 مقابل 2018–2025", "Inflation volatility: 2011–2017 against 2018–2025"],
  s: ["متوسط كل نافذة، والانحراف المعياري، ونسبة التقلب بينهم.", "Each window's mean, its standard deviation, and the ratio of the two volatilities."],
  ex: { what: ["بيقسم سنوات التضخم المنشورة لنافذتين، ويحسب لكل نافذة المتوسط والانحراف المعياري، ويقارن التقلب.",
               "It splits the published inflation years into two windows, computes each window's mean and standard deviation, and compares the volatility."],
        ana: ["زي ما تقارن ثبات ضغط الدم في سنتين: نفس المتوسط ممكن يكون مستقر في سنة ومتقلب في سنة تانية.",
              "Like comparing how steady your blood pressure was in two years: the same average can be stable in one year and jumpy in another."],
        why: ["التقلب هو اللي بيصعّب التخطيط: متوسط 12% ثابت أسهل بكتير من متوسط 12% بيتنقل بين 3% و30%.",
              "Volatility is what makes planning hard: a steady 12% average is far easier than a 12% average that swings between 3% and 30%."] },
  run: function () {
    var a = [], b = [];
    mYears("CPI_INFL", "EGY").forEach(function (y) {
      var v = val("CPI_INFL", "EGY", y);
      if (y <= 2017) a.push(v); else b.push(v);
    });
    if (a.length < 3 || b.length < 3) return none("إحدى النافذتين أقل من ثلاث سنوات.", "One window has fewer than three years.");
    var ma = mean(a), mb = mean(b), sa = sd(a), sb = sd(b);
    var ratio = sa ? sb / sa : null;
    return {
      html: figs([[t("متوسط 2011–2017", "Mean 2011–2017"), fmt0(ma, 1), "%", a.length + " " + t("سنة", "years")],
                  [t("متوسط 2018–2025", "Mean 2018–2025"), fmt0(mb, 1), "%", b.length + " " + t("سنة", "years")],
                  [t("الانحراف المعياري 2011–2017", "Standard deviation 2011–2017"), fmt0(sa, 1), t("نقطة", "points"), t("مقاس", "measured")],
                  [t("الانحراف المعياري 2018–2025", "Standard deviation 2018–2025"), fmt0(sb, 1), t("نقطة", "points"), t("مقاس", "measured")],
                  [t("نسبة التقلب", "Volatility ratio"), fmt0(ratio, 2), "×", t("الثانية ÷ الأولى", "second ÷ first")]]) +
        svgLine([{ label: t("التضخم", "Inflation"), color: COLORS[0], pts: rangePts("CPI_INFL", "EGY", 2011, 2025) }],
          { y0: 2011, y1: 2025, dec: 1, aria: t("التضخم السنوي", "Annual inflation") }),
      f: "mean(2011–2017) = Σ ÷ " + a.length + " = " + fmt0(ma, 2) + "%   sd = " + fmt0(sa, 2) + "\nmean(2018–2025) = Σ ÷ " + b.length + " = " + fmt0(mb, 2) + "%   sd = " + fmt0(sb, 2) + "\nratio = " + fmt0(sb, 2) + " ÷ " + fmt0(sa, 2) + " = " + fmt0(ratio, 2) + "×",
      as: t("الانحراف المعياري بعينة (n−1) على سنوات منشورة فقط. تقسيم النافذتين اختيار تحليلي عند 2018، مش سنة رسمية.",
            "The standard deviation is the sample one (n−1) over published years only. Splitting the windows at 2018 is an analytical choice, not an official date."),
      cn: t("متوسط التضخم ارتفع من " + fmt0(ma, 1) + "% إلى " + fmt0(mb, 1) + "%، لكن الأهم إن التقلب " + (ratio >= 1 ? "زاد" : "قل") + " " + fmt0(ratio, 2) + " مرة. يعني النافذة التانية مش بس أعلى، لكن كمان أقل قابلية للتوقع، وده اللي بيخلي التخطيط أصعب.",
            "Average inflation rose from " + fmt0(ma, 1) + "% to " + fmt0(mb, 1) + "%, but more importantly volatility " + (ratio >= 1 ? "rose" : "fell") + " by a factor of " + fmt0(ratio, 2) + ". The second window is not only higher but less predictable, which is what makes planning harder.")
    };
  }});

ana({ sec: "real", inds: ["CPI_INFL"],
  t: ["أطول سلسلة سنوات والتضخم بيزيد", "The longest run of years with rising inflation"],
  s: ["عدد السنوات الصاعدة والهابطة، وأطول سلسلة متصلة منهم.", "How many years rose and how many fell, and the longest unbroken run of either."],
  ex: { what: ["بيعدّ السنوات اللي فيها التضخم أعلى من السنة اللي قبلها، واللي أقل، ويدور على أطول سلسلة متصلة في كل اتجاه.",
               "It counts the years when inflation was higher than the year before and the years it was lower, then finds the longest unbroken run in each direction."],
        ana: ["زي ما تعدّ كام شهر متصل زاد فيه إيجارك بدون انقطاع: السلسلة بتقول إن الضغط مستمر، مش حادثة سنة واحدة.",
              "Like counting how many months in a row your rent went up without a break: the run says the pressure is continuous, not a one-year event."],
        why: ["سلسلة صاعدة متصلة أشد من قفزة واحدة، لأنها بتعني إن التوقعات نفسها بتتحرك مع كل سنة.",
              "An unbroken rising run is harsher than a single jump, because it means expectations themselves move every year."] },
  run: function () {
    var ys = mYears("CPI_INFL", "EGY");
    if (ys.length < 6) return none("لا توجد سنوات كافية.", "Not enough years.");
    var up = 0, dn = 0, runU = 0, runD = 0, bestU = 0, bestD = 0, endU = null, endD = null;
    for (var i = 1; i < ys.length; i++) {
      var d = val("CPI_INFL", "EGY", ys[i]) - val("CPI_INFL", "EGY", ys[i - 1]);
      if (d > 0) { up++; runU++; runD = 0; if (runU > bestU) { bestU = runU; endU = ys[i]; } }
      else if (d < 0) { dn++; runD++; runU = 0; if (runD > bestD) { bestD = runD; endD = ys[i]; } }
      else { runU = 0; runD = 0; }
    }
    return {
      html: figs([[t("سنوات صاعدة", "Years rising"), String(up), t("من " + (ys.length - 1), "of " + (ys.length - 1)), ys[0] + "→" + ys[ys.length - 1]],
                  [t("سنوات هابطة", "Years falling"), String(dn), t("من " + (ys.length - 1), "of " + (ys.length - 1)), ""],
                  [t("أطول سلسلة صاعدة", "Longest rising run"), String(bestU), t("سنة", "years"), endU ? (endU - bestU + 1) + "–" + endU : "—"],
                  [t("أطول سلسلة هابطة", "Longest falling run"), String(bestD), t("سنة", "years"), endD ? (endD - bestD + 1) + "–" + endD : "—"]]) +
        svgBars(ys.slice(1).map(function (y) {
          var d = val("CPI_INFL", "EGY", y) - val("CPI_INFL", "EGY", y - 1);
          return { label: String(y), v: d, year: y, color: d >= 0 ? COLORS[2] : COLORS[0] };
        }), { dec: 1, ml: 70, aria: t("تغير التضخم سنة بسنة", "Year-on-year change in inflation") }),
      f: "rises = |{ y : CPI_INFL(y) > CPI_INFL(y−1) }| = " + up + " of " + (ys.length - 1) + "\nfalls = " + dn + "\nlongest rising run = " + bestU + (endU ? " years, ending " + endU : "") + "\nlongest falling run = " + bestD + (endD ? " years, ending " + endD : ""),
      as: t("العدّ على السنوات المنشورة المتصلة فقط، ولو سنة ناقصة في النص السلسلة بتتقارن مع اللي قبلها المتاح. سنة كسر السلسلة مش موجودة في مصر.",
            "The count uses consecutive published years only; where a year is missing the comparison is with the previous available year. Egypt has no series break in this dataset."),
      cn: t("التضخم زاد في " + up + " سنة ونزل في " + dn + " سنة، وأطول سلسلة صاعدة " + bestU + " سنوات" + (endU ? " انتهت في " + endU : "") + ". العدد الكبير من السنوات الصاعدة يعني إن الاتجاه كان تصاعدياً أكتر من كونه تذبذباً حول مستوى ثابت.",
            "Inflation rose in " + up + " years and fell in " + dn + ", with the longest rising run at " + bestU + " years" + (endU ? ", ending in " + endU : "") + ". The large number of rising years means the direction was upward more than a wobble around a fixed level.")
    };
  }});

ana({ sec: "real", inds: ["FX", "CPI_INFL"],
  t: ["أثر سعر الصرف على التضخم بسنة تأخير", "The exchange rate's effect on inflation one year later"],
  s: ["معامل الارتباط بين تغير الجنيه في سنة والتضخم في السنة اللي بعدها، مقابل نفس السنة.", "The correlation between the pound's move in one year and inflation the next, against the same year."],
  ex: { what: ["بيقيس ارتباط تغير سعر الصرف في سنة معينه بالتضخم في نفس السنة، ومرة تانية بالتضخم في السنة اللي بعدها، ويقارن الرقمين.",
               "It measures the link between the exchange-rate change in a year and inflation in the same year, then with inflation a year later, and compares the two."],
        ana: ["زي ما تلاحظ إن زيادة سعر البنزين بتظهر في فاتورة النقل بعد شهرين مش في نفس الشهر: الأثر بياخد وقت.",
              "Like noticing a fuel-price rise shows up in your transport bill two months later, not in the same month: the effect takes time."],
        why: ["لو الأثر بيبان بعد سنة، فرفع الفايدة أو تثبيت السعر النهاردة لازم ياخد في حسبانه تضخم السنة الجاية، مش الشهر الحالي.",
              "If the effect shows a year later, then today's rate decision has to price next year's inflation, not this month's."] },
  run: function () {
    var same = [], lag = [];
    var ys = mYears("CPI_INFL", "EGY");
    for (var i = 1; i < ys.length; i++) {
      var y = ys[i], f0 = val("FX", "EGY", y - 1), f1 = val("FX", "EGY", y);
      if (f0 === null || f1 === null) continue;
      var fxChg = (f1 / f0 - 1) * 100;
      same.push([fxChg, val("CPI_INFL", "EGY", y)]);
      var next = val("CPI_INFL", "EGY", y + 1);
      if (next !== null) lag.push([fxChg, next]);
    }
    if (same.length < 5) return none("لا توجد أزواج كافية.", "Not enough pairs.");
    var rSame = pearson(same), rLag = pearson(lag);
    return {
      html: figs([[t("ارتباط نفس السنة", "Same-year correlation"), fmt0(rSame, 2), "r", same.length + " " + t("زوج", "pairs")],
                  [t("ارتباط السنة اللي بعدها", "Next-year correlation"), fmt0(rLag, 2), "r", lag.length + " " + t("زوج", "pairs")],
                  [t("الفرق", "Difference"), sgn((rLag || 0) - (rSame || 0), 2), "", t("تأخير − نفس السنة", "lag − same year")]]) +
        tbl([t("السنة", "Year"), t("تغير سعر الصرف %", "Exchange-rate change %"), t("التضخم %", "Inflation %"), t("تضخم السنة اللي بعدها %", "Inflation the next year %")],
          ys.slice(1).map(function (y) {
            var f0 = val("FX", "EGY", y - 1), f1 = val("FX", "EGY", y);
            var nx = val("CPI_INFL", "EGY", y + 1);
            return [String(y), f0 && f1 ? sgn((f1 / f0 - 1) * 100, 1) : "—", fmt0(val("CPI_INFL", "EGY", y), 1), nx === null ? "—" : fmt0(nx, 1)];
          })) +
        cap(t("الارتباط بين −1 و+1، والقرب من 1 معناه حركة في نفس الاتجاه. الارتباط مش سببية، ومصر مرت بانخفاضات كبيرة في الجنيه وأزمات في نفس السنين، فالاتنين ممكن يكونوا نتيجة سبب تالت.",
              "Correlation runs from −1 to +1, and closeness to 1 means movement in the same direction. Correlation is not causation, and Egypt had large pound moves and crises in the same years, so both could follow a third cause.")),
      f: "r_same = corr( ΔFX(y) , CPI_INFL(y) ) = " + fmt0(rSame, 3) + "  over " + same.length + " years\nr_lag  = corr( ΔFX(y) , CPI_INFL(y+1) ) = " + fmt0(rLag, 3) + "  over " + lag.length + " years\nΔFX(y) = (FX(y) ÷ FX(y−1) − 1) × 100",
      as: t("معامل ارتباط بيرسون على سنوات منشورة فقط، بدون استبعاد سنوات الأزمات. سنة واحدة كبيرة ممكن تحرك المعامل كله في سلسلة من 14 سنة.",
            "Pearson correlation over published years only, with no exclusion of crisis years. A single large year can move the whole coefficient in a 14-year series."),
      cn: t("الارتباط مع نفس السنة " + fmt0(rSame, 2) + " ومع السنة اللي بعدها " + fmt0(rLag, 2) + ". " + (Math.abs(rLag) > Math.abs(rSame) ? "الأثر بيبان أقوى بعد سنة، فالتضخم بيتحرك متأخر عن سعر الصرف." : "الأثر الأقوى في نفس السنة، فالمسار الأساسي مباشر وليس متأخراً.") + " الرقمين وصف للحركة مع بعضها، مش دليل على سبب.",
            "The correlation with the same year is " + fmt0(rSame, 2) + " and with the following year " + fmt0(rLag, 2) + ". " + (Math.abs(rLag) > Math.abs(rSame) ? "The link is stronger a year later, so inflation moves after the exchange rate." : "The stronger link is in the same year, so the main channel is immediate rather than delayed.") + " Both numbers describe movement together, not proof of a cause.")
    };
  }});

ana({ sec: "real", inds: ["RES", "ITG_M"],
  t: ["تغطية الاحتياطي: أضعف سنة وأقواها", "Reserve cover: the weakest and strongest year"],
  s: ["أقل وأعلى تغطية بالشهور منذ 2000، وعدد السنوات اللي نزلت تحت 3 شهور.", "The lowest and highest cover in months since 2000, and how many years fell below three months."],
  ex: { what: ["بيحسب لكل سنة تغطية الاحتياطي بالشهور (الاحتياطي ÷ الواردات الشهرية)، ويدور على أقل وأعلى سنة، ويعدّ السنوات تحت 3 شهور.",
               "For each year it computes reserve cover in months (reserves ÷ monthly imports), finds the lowest and highest year, and counts the years below three months."],
        ana: ["زي ما تحسب كام شهر تقدر تعيش على مدخراتك لو دخلك وقف: التغطية بالشهور مقياس للأمان مش لحجم الاحتياطي.",
              "Like working out how many months your savings would last if your income stopped: cover in months measures safety, not the size of the savings."],
        why: ["الاحتياطي 40 مليار في اقتصاد صادراته ووارداته كبيرة أقل أماناً من 20 مليار في اقتصاد أصغر. الشهور هي المقياس اللي بيتقارن.",
              "Reserves of 40bn in an economy with large trade are less safe than 20bn in a smaller one. Months are the comparable measure."] },
  run: function () {
    var rows = [];
    years("RES", "EGY").forEach(function (y) {
      if (y < 2000 || y >= PROJ_FROM) return;
      var r = val("RES", "EGY", y), m = val("ITG_M", "EGY", y);
      if (r === null || m === null || m <= 0) return;
      rows.push({ y: y, cover: r / (m / 12) });
    });
    if (rows.length < 5) return none("لا توجد سنوات كافية.", "Not enough years.");
    var lo = rows.slice().sort(function (a, b) { return a.cover - b.cover; })[0];
    var hi = rows.slice().sort(function (a, b) { return b.cover - a.cover; })[0];
    var under = rows.filter(function (r) { return r.cover < 3; });
    var last = rows[rows.length - 1];
    return {
      html: figs([[t("أضعف سنة", "Weakest year"), fmt0(lo.cover, 1), t("شهر", "months"), String(lo.y)],
                  [t("أقوى سنة", "Strongest year"), fmt0(hi.cover, 1), t("شهر", "months"), String(hi.y)],
                  [t("آخر سنة", "Latest year"), fmt0(last.cover, 1), t("شهر", "months"), String(last.y)],
                  [t("سنوات تحت 3 شهور", "Years below three months"), String(under.length), t("من " + rows.length, "of " + rows.length), under.map(function (r) { return r.y; }).join(", ") || "—"]]) +
        svgLine([{ label: t("تغطية الاحتياطي", "Reserve cover"), color: COLORS[1], pts: rows.map(function (r) { return [r.y, r.cover]; }) }],
          { y0: 2000, y1: rows[rows.length - 1].y, dec: 1, aria: t("تغطية الاحتياطي بالشهور", "Reserve cover in months") }),
      f: "cover(y) = RES(y) ÷ (ITG_M(y) ÷ 12)\nweakest: " + fmt0(lo.cover, 2) + " months in " + lo.y + "  = " + bn(val("RES", "EGY", lo.y)) + " ÷ (" + bn(val("ITG_M", "EGY", lo.y)) + " ÷ 12)\nstrongest: " + fmt0(hi.cover, 2) + " months in " + hi.y + "\nlatest: " + fmt0(last.cover, 2) + " months in " + last.y,
      as: t("الواردات هنا واردات السلع من بيانات التجارة (CIF)، مش كل مدفوعات الخارج، فالتغطية دي أقل من التغطية اللي بتشمل خدمات ودخل مستثمرين. الاحتياطي بالذهب بسعر السوق.",
            "Imports here are goods imports from the trade statistics (CIF), not all external payments, so this cover is narrower than one including services and investment income. Reserves are gold at market value."),
      cn: t("أضعف تغطية كانت " + fmt0(lo.cover, 1) + " شهر في " + lo.y + " وأقواها " + fmt0(hi.cover, 1) + " شهر في " + hi.y + "، والوضع الحالي " + fmt0(last.cover, 1) + " شهر في " + last.y + ". " + (under.length ? under.length + " سنة نزلت تحت 3 شهور، وده اللي بيحوّل الاحتياطي من رقم كبير لمسألة ثقة." : "مفيش سنة نزلت تحت 3 شهور في الفترة دي."),
            "The weakest cover was " + fmt0(lo.cover, 1) + " months in " + lo.y + " and the strongest " + fmt0(hi.cover, 1) + " in " + hi.y + ", with " + fmt0(last.cover, 1) + " months in " + last.y + ". " + (under.length ? under.length + " years fell below three months, which is when reserves stop being a big number and become a question of confidence." : "No year in the period fell below three months."))
    };
  }});
