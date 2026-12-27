
/* ============================================================================
   Section 2 — Public finances (14–24)
   ========================================================================== */
sec("fiscal", "المالية العامة", "Public finances");

ana({ sec: "fiscal", inds: ["FM_REV"],
  t: ["الإيرادات: أول سنة وآخر سنة", "Revenue: first year and last year"],
  s: ["إيرادات الحكومة العامة كنسبة من الناتج، من أول سنة مقاسة لآخر سنة.", "General government revenue as a share of GDP, from the first measured year to the last."],
  ex: { what: ["بيقارن نسبة الإيرادات من الناتج في أول سنة مقاسة بآخر سنة مقاسة، ويحسب الفرق بالنقاط المئوية.",
               "It compares revenue as a share of GDP in the first measured year with the last, and computes the difference in percentage points."],
        ana: ["زي ما تقارن نسبة اللي بيدخل بيتك من مرتبك في 2010 وفي 2025: النسبة بتقول قوة الدخل مقارنة بالاحتياج.",
              "Like comparing what share of your needs your salary covered in 2010 and 2025: the ratio shows the strength of income against needs."],
        why: ["الإيرادات هي اللي بتحدد قدرة الدولة على الإنفاق بدون استدانة، ونسبتها من الناتج هي المقياس اللي بيتقارن بين الدول.",
              "Revenue sets how much a state can spend without borrowing, and its share of GDP is the comparable measure across countries."] },
  run: function () {
    var a = earliest("FM_REV", "EGY", 1990), b = LM("FM_REV", "EGY");
    if (!a || !b || a.y === b.y) return none("لا توجد بيانات كافية.", "Not enough data.");
    return {
      html: figs([[t("سنة " + a.y, "Year " + a.y), fmt0(a.v, 1), "% " + t("من الناتج", "of GDP"), P("FM_REV", a.y)],
                  [t("سنة " + b.y, "Year " + b.y), fmt0(b.v, 1), "% " + t("من الناتج", "of GDP"), P("FM_REV", b.y) + " " + (isEst("FM_REV", b.y) ? t("(تقدير)", "(estimate)") : "")],
                  [t("الفرق", "Change"), sgn(b.v - a.v, 1), t("نقطة مئوية", "pp"), (b.y - a.y) + " " + t("سنة", "years")]]),
      f: "change = revenue(" + b.y + ") − revenue(" + a.y + ") = " + fmt0(b.v, 2) + " − " + fmt0(a.v, 2) + " = " + sgn(b.v - a.v, 2) + " pp",
      as: t("القيم من قاعدة Fiscal Monitor وهي نسبة من الناتج، فالتغير فيها مش بالجنيه. سنة " + b.y + " تقدير للصندوق لسنة لم تُغلق بياناتها.",
            "Values come from the Fiscal Monitor as shares of GDP, so the change is not in pounds. " + b.y + " is an IMF staff estimate for a year whose data are not yet closed."),
      cn: t("إيرادات الحكومة العامة انتقلت من " + fmt0(a.v, 1) + "% من الناتج سنة " + a.y + " إلى " + fmt0(b.v, 1) + "% سنة " + b.y + "، تغير " + sgn(b.v - a.v, 1) + " نقطة في " + (b.y - a.y) + " سنة. النسبة لوحدها مش حكم على العدالة الضريبية، لكنها اللي بتحدد حجم الإنفاق الممكن.",
            "General government revenue moved from " + fmt0(a.v, 1) + "% of GDP in " + a.y + " to " + fmt0(b.v, 1) + "% in " + b.y + ", a change of " + sgn(b.v - a.v, 1) + " points over " + (b.y - a.y) + " years. The ratio is not a verdict on tax fairness, but it sets the possible size of spending.")
    };
  }});

ana({ sec: "fiscal", inds: ["FM_EXP"],
  t: ["المصروفات: أول سنة وآخر سنة", "Expenditure: first year and last year"],
  s: ["مصروفات الحكومة العامة كنسبة من الناتج، والفرق.", "General government spending as a share of GDP, and the change."],
  ex: { what: ["بيقارن نسبة المصروفات من الناتج في أول وآخر سنة مقاسة.",
               "It compares spending as a share of GDP in the first and last measured year."],
        ana: ["زي ما تقارن نسبة إيجار البيت من مرتبك في سنتين: النسبة بتقول الحمل الحقيقي، مش المبلغ الاسمي.",
              "Like comparing rent as a share of your salary in two years: the ratio shows the real burden, not the nominal amount."],
        why: ["الإنفاق هو الخدمات والدعم والأجور؛ نسبته من الناتج بتقول حجم الدولة في الاقتصاد.",
              "Spending is services, subsidies and wages; its share of GDP says how large the state is in the economy."] },
  run: function () {
    var a = earliest("FM_EXP", "EGY", 1990), b = LM("FM_EXP", "EGY");
    if (!a || !b) return none("لا توجد بيانات.", "No data.");
    return {
      html: figs([[t("سنة " + a.y, "Year " + a.y), fmt0(a.v, 1), "% " + t("من الناتج", "of GDP"), P("FM_EXP", a.y)],
                  [t("سنة " + b.y, "Year " + b.y), fmt0(b.v, 1), "% " + t("من الناتج", "of GDP"), P("FM_EXP", b.y)],
                  [t("الفرق", "Change"), sgn(b.v - a.v, 1), t("نقطة مئوية", "pp"), (b.y - a.y) + " " + t("سنة", "years")]]),
      f: "change = expenditure(" + b.y + ") − expenditure(" + a.y + ") = " + fmt0(b.v, 2) + " − " + fmt0(a.v, 2) + " = " + sgn(b.v - a.v, 2) + " pp",
      as: t("المصروفات هنا كل ما تنفقه الحكومة العامة، بما فيه الفوائد؛ مقارنتها بالإيرادات هي اللي تطلع العجز.",
            "Spending here is everything general government spends, interest included; comparing it with revenue is what produces the deficit."),
      cn: t("المصروفات " + fmt0(b.v, 1) + "% من الناتج سنة " + b.y + " مقابل " + fmt0(a.v, 1) + "% سنة " + a.y + "، تغير " + sgn(b.v - a.v, 1) + " نقطة. الفرق عن الإيرادات في نفس السنة هو العجز اللي في التحليل اللي بعده.",
            "Spending was " + fmt0(b.v, 1) + "% of GDP in " + b.y + " against " + fmt0(a.v, 1) + "% in " + a.y + ", a change of " + sgn(b.v - a.v, 1) + " points. The gap to revenue in the same year is the deficit in the next analysis.")
    };
  }});

ana({ sec: "fiscal", inds: ["FM_BAL"],
  t: ["العجز: آخر رقم ومتوسط خمس سنين", "The deficit: latest figure and five-year average"],
  s: ["صافي الإقراض/الاقتراض في آخر سنة مقاسة، ومتوسط آخر خمس سنوات.", "Net lending/borrowing in the last measured year, and the average of the last five."],
  ex: { what: ["بياخد آخر رقم مقاس للعجز (سالب = عجز) ويحسب متوسط آخر خمس سنوات مقاسة.",
               "It takes the last measured deficit (negative = deficit) and averages the last five measured years."],
        ana: ["زي ما تبص على ميزانية البيت: شهر واحد ممكن يكون استثنائي، لكن متوسط خمس شهور بيقول النمط.",
              "Like looking at a household budget: one month can be unusual, but a five-month average shows the pattern."],
        why: ["العجز هو الفرق اللي بيتغطى بالاستدانة، ومتوسطه هو اللي بيحدد مسار الدين.",
              "The deficit is the gap covered by borrowing, and its average sets the debt path."] },
  run: function () {
    var ys = years("FM_BAL", "EGY").filter(function (y) { return y < PROJ_FROM; });
    if (ys.length < 5) return none("لا توجد خمس سنوات مقاسة.", "Fewer than five measured years.");
    var last5 = ys.slice(-5), s = 0;
    last5.forEach(function (y) { s += val("FM_BAL", "EGY", y); });
    var avg = s / last5.length, b = LM("FM_BAL", "EGY");
    var worst = null;
    ys.forEach(function (y) { var v = val("FM_BAL", "EGY", y); if (!worst || v < worst.v) worst = { y: y, v: v }; });
    return {
      html: figs([[t("آخر سنة مقاسة", "Last measured"), fmt0(b.v, 1), "% " + t("من الناتج", "of GDP"), P("FM_BAL", b.y)],
                  [t("متوسط 5 سنوات", "5-year average"), fmt0(avg, 1), "%", last5[0] + "–" + last5[4]],
                  [t("أعمق عجز", "Deepest deficit"), fmt0(worst.v, 1), "%", P("FM_BAL", worst.y)],
                  [t("عدد سنوات العجز", "Years in deficit"), String(ys.filter(function (y) { return val("FM_BAL", "EGY", y) < 0; }).length), t("من " + ys.length, "of " + ys.length), ""]]),
      f: "average = Σ FM_BAL(y) ÷ n = " + fmt0(s, 1) + " ÷ " + last5.length + " = " + fmt0(avg, 2) + "%\nmeasured years only: y < " + PROJ_FROM,
      as: t("الرقم السالب معناه عجز. سنة " + PROJ_FROM + " وما بعدها إسقاطات ومستبعدة من المتوسط هنا.",
            "A negative number is a deficit. " + PROJ_FROM + " and later are projections and are excluded from this average."),
      cn: t("آخر عجز مقاس " + fmt0(b.v, 1) + "% من الناتج (" + b.y + ")، ومتوسط الخمس سنوات " + fmt0(avg, 1) + "%. " + (Math.abs(avg) > 5 ? "المتوسط فوق 5% من الناتج، وهو مستوى بيزوّد الدين كنسبة من الناتج لو النمو الاسمي أقل من كده." : "المتوسط أقل من 5% من الناتج."),
            "The last measured deficit is " + fmt0(b.v, 1) + "% of GDP (" + b.y + ") and the five-year average " + fmt0(avg, 1) + "%. " + (Math.abs(avg) > 5 ? "The average is above 5% of GDP, a level that raises the debt ratio when nominal growth is lower than that." : "The average is below 5% of GDP."))
    };
  }});

ana({ sec: "fiscal", inds: ["FM_BAL"],
  t: ["كام سنة عجزها فوق 5% من الناتج", "How many years with a deficit above 5% of GDP"],
  s: ["عدد السنوات المقاسة اللي تعدّت حد 5%، وأسماؤها.", "The number of measured years above the 5% line, and their names."],
  ex: { what: ["بيعدّ السنوات اللي فيها العجز أكبر من 5% من الناتج ويسمّيها.",
               "It counts the years when the deficit exceeded 5% of GDP and names them."],
        ana: ["زي ما تعدّ الشهور اللي صرفت فيها أكتر من نص دخلك.",
              "Like counting the months you spent more than half your income."],
        why: ["5% من الناتج حد شائع في النقاش الاقتصادي، وفوقه بيبقى استقرار الدين أصعب.",
              "5% of GDP is a common line in economic debate, and above it debt stability gets harder."] },
  run: function () {
    var ys = years("FM_BAL", "EGY").filter(function (y) { return y < PROJ_FROM; });
    var over = ys.filter(function (y) { return val("FM_BAL", "EGY", y) < -5; });
    if (!ys.length) return none("لا توجد بيانات.", "No data.");
    return {
      html: figs([[t("فوق 5%", "Above 5%"), String(over.length), t("من " + ys.length + " سنة مقاسة", "of " + ys.length + " measured years"), over.join(", ") || "—"],
                  [t("النسبة", "Share"), fmt0((over.length / ys.length) * 100, 0), "%", ""]]),
      f: "count = |{ y : FM_BAL(y) < −5 }| = " + over.length + " of " + ys.length,
      as: t("الحد 5% اختيار هذا التحليل. القيم سالبة للعجز، فالمقارنة بـ−5.",
            "The 5% line is this analysis's choice. Deficits are negative values, so the test is against −5."),
      cn: t(over.length ? "العجز تعدّى 5% من الناتج في " + over.length + " سنة من " + ys.length + " سنة مقاسة: " + over.join(", ") + ". ده مش استثناء، ده نمط متكرر."
                         : "العجز مابقاش فوق 5% من الناتج في أي سنة مقاسة في هذه السلسلة.",
            over.length ? "The deficit passed 5% of GDP in " + over.length + " of " + ys.length + " measured years: " + over.join(", ") + ". That is a recurring pattern, not an exception."
                        : "The deficit never passed 5% of GDP in any measured year of this series.")
    };
  }});

ana({ sec: "fiscal", inds: ["FM_BAL", "FM_PBAL"],
  t: ["فاتورة الفوائد: الفرق بين الرصيد الكلي والأولي", "The interest bill: overall against primary balance"],
  s: ["الفرق بين الرصيدين هو ما تدفعه الدولة فوائد، كنسبة من الناتج.", "The gap between the two balances is what the state pays in interest, as a share of GDP."],
  ex: { what: ["بيطرح الرصيد الأولي من الرصيد الكلي؛ الناتج هو مدفوعات الفوائد كنسبة من الناتج.",
               "It subtracts the primary balance from the overall balance; the result is interest payments as a share of GDP."],
        ana: ["زي ما تفرّق بين مصروف البيت الجديد والقسط القديم: الأول اختياري، والتاني نتيجة ديون سابقة.",
              "Like separating new household spending from an old loan instalment: the first is a choice, the second the result of past borrowing."],
        why: ["لما الفوائد تاكل جزء كبير من الإيرادات، بيقل المتبقي للصحة والتعليم والاستثمار.",
              "When interest eats a large part of revenue, less is left for health, education and investment."] },
  run: function () {
    var b = LM("FM_BAL", "EGY"), p = LM("FM_PBAL", "EGY");
    if (!b || !p || b.y !== p.y) return none("لا توجد سنة مشتركة.", "No shared year.");
    var interest = p.v - b.v;
    var b0 = latest("FM_BAL", "EGY", b.y - 9), p0 = b0 ? latest("FM_PBAL", "EGY", b0.y) : null;
    var interest0 = (b0 && p0 && b0.y === p0.y) ? p0.v - b0.v : null;
    return {
      html: figs([[t("الرصيد الكلي", "Overall balance"), fmt0(b.v, 1), "% " + t("من الناتج", "of GDP"), P("FM_BAL", b.y)],
                  [t("الرصيد الأولي", "Primary balance"), fmt0(p.v, 1), "% " + t("من الناتج", "of GDP"), P("FM_PBAL", p.y)],
                  [t("الفوائد", "Interest"), fmt0(interest, 1), "% " + t("من الناتج", "of GDP"), t("محسوب", "computed")],
                  [t("قبل عشر سنين", "Ten years earlier"), interest0 === null ? "—" : fmt0(interest0, 1), "% " + t("من الناتج", "of GDP"), b0 ? String(b0.y) : "—"]]),
      f: "interest = primary − overall = " + fmt0(p.v, 2) + " − (" + fmt0(b.v, 2) + ") = " + fmt0(interest, 2) + " pp of GDP",
      as: t("الفرق بين الرصيدين هو الفوائد بشرط إن مفيش بنود تانية بينهم. ده حساب من رقمين منشورين، مش بند منشور بنفسه.",
            "The gap between the two balances is interest, provided nothing else sits between them. It is computed from two published figures, not a published line item."),
      cn: t("فوائد الدين في " + b.y + " تساوي " + fmt0(interest, 1) + " نقطة من الناتج، أي " + fmt0((interest / Math.max(0.01, Math.abs(b.v))) * 100, 0) + "% من حجم العجز نفسه. " + (interest0 !== null ? "وقبل عشر سنين كانت " + fmt0(interest0, 1) + " نقطة." : "") + " الفوائد مش اختيار سنوي، هي نتيجة الدين المتراكم.",
            "Interest on the debt in " + b.y + " equals " + fmt0(interest, 1) + " points of GDP, which is " + fmt0((interest / Math.max(0.01, Math.abs(b.v))) * 100, 0) + "% of the deficit itself. " + (interest0 !== null ? "Ten years earlier it was " + fmt0(interest0, 1) + " points." : "") + " Interest is not an annual choice; it is the result of accumulated debt.")
    };
  }});

ana({ sec: "fiscal", inds: ["FM_REV", "FM_EXP", "FM_BAL"],
  t: ["الإيرادات ناقص المصروفات = العجز المنشور؟", "Revenue minus spending = the published deficit?"],
  s: ["فحص اتساق: هل الفرق بين الرقمين المنشورين يطابق الرصيد المنشور؟", "A consistency check: does the gap between the two published figures match the published balance?"],
  ex: { what: ["بيحسب الإيرادات ناقص المصروفات لكل سنة، ويقارن الناتج بالرصيد المنشور، ويطلع أكبر فرق.",
               "It computes revenue minus spending for each year, compares the result with the published balance, and reports the largest gap."],
        ana: ["زي ما تجمع بنود فاتورة وتقارنها بالإجمالي المكتوب في آخرها: لو مختلفين، فيه بند ناقص أو تقريب.",
              "Like adding up an invoice's lines and comparing with the total printed at the bottom: if they differ, a line is missing or rounded."],
        why: ["فحص الاتساق بيكشف لو فيه بنود مش داخلة في أحد الرقمين، وهو أرخص اختبار لجودة البيانات.",
              "A consistency check reveals items missing from one of the two figures, and it is the cheapest data-quality test there is."] },
  run: function () {
    var ys = years("FM_BAL", "EGY").filter(function (y) { return y < PROJ_FROM; }), rows = [], maxd = null;
    ys.forEach(function (y) {
      var r = val("FM_REV", "EGY", y), e = val("FM_EXP", "EGY", y), b = val("FM_BAL", "EGY", y);
      if (r === null || e === null || b === null) return;
      var d = (r - e) - b;
      rows.push([String(y), fmt0(r, 1), fmt0(e, 1), fmt0(r - e, 1), fmt0(b, 1), sgn(d, 2)]);
      if (!maxd || Math.abs(d) > Math.abs(maxd.d)) maxd = { y: y, d: d };
    });
    if (!rows.length) return none("لا توجد سنوات مشتركة.", "No overlapping years.");
    return {
      html: figs([[t("أكبر فرق", "Largest gap"), sgn(maxd.d, 2), t("نقطة", "pp"), t("سنة ", "year ") + maxd.y],
                  [t("سنوات مفحوصة", "Years checked"), String(rows.length), "", t("مقاسة فقط", "measured only")]]) +
        tbl([t("السنة", "Year"), t("إيرادات %", "Revenue %"), t("مصروفات %", "Spending %"), t("الفرق %", "Difference %"), t("الرصيد المنشور %", "Published balance %"), t("التضارب", "Gap")], rows.slice(-10)),
      f: "computed(y) = revenue(y) − expenditure(y)\ngap(y) = computed(y) − published balance(y)\nmax |gap| = " + fmt0(maxd.d, 3) + " pp in " + maxd.y,
      as: t("لو الفرق كبير، سببه عادةً بنود بتتسجل في الرصيد ومش في الإيرادات أو المصروفات (مثل التمويل أو التعديلات). التطبيق بيعرض الفرق ومش بيصححه.",
            "A large gap usually comes from items recorded in the balance but not in revenue or spending (financing, adjustments). The app reports the gap and does not correct it."),
      cn: t("أكبر تضارب " + fmt0(Math.abs(maxd.d), 2) + " نقطة في " + maxd.y + "، والباقي صغير. ده معناه إن الأرقام الثلاثة متسقة في الغالب، والفرق الصغير تقريب أو بنود تمويل.",
            "The largest inconsistency is " + fmt0(Math.abs(maxd.d), 2) + " points in " + maxd.y + ", and the rest are small. That means the three figures are mostly consistent, with small gaps from rounding or financing items.")
    };
  }});

ana({ sec: "fiscal", inds: ["FM_BAL"],
  t: ["ترتيب مصر في العجز بين الثمانية", "Egypt's deficit rank among the eight"],
  s: ["موقع العجز المصري بين الدول الثمانية، كل دولة بآخر سنة مقاسة.", "Where Egypt's deficit sits among the eight, each at its last measured year."],
  ex: { what: ["بيرتب الدول من أكبر عجز لأصغر عجز في آخر سنة مقاسة لكل دولة.",
               "It ranks the countries from the largest deficit to the smallest at each country's last measured year."],
        ana: ["زي ما تقارن عجز ميزانية بيتك بعجز بيوت الجيران: المهم النسبة للدخل، مش المبلغ.",
              "Like comparing your household's shortfall with the neighbours': the ratio to income matters, not the amount."],
        why: ["العجز النسبي هو اللي بيحدد ضغط التمويل على الدولة مقارنة بجيرانها.",
              "The relative deficit sets a state's financing pressure compared with its neighbours."] },
  run: function () {
    var rows = rankAt("FM_BAL", PROJ_FROM - 1, "asc");
    if (rows.length < 3) return none("لا توجد بيانات كافية.", "Not enough data.");
    var eg = null;
    rows.forEach(function (r) { if (r.cty === "EGY") eg = r; });
    if (!eg) return none("لا يوجد رقم لمصر.", "No figure for Egypt.");
    return {
      html: figs([[t("مركز مصر", "Egypt's rank"), String(eg.rank) + " / " + rows.length, "", t("من الأعمق عجزاً", "deepest deficit first")],
                  [t("عجز مصر", "Egypt's deficit"), fmt0(eg.v, 1), "%", P("FM_BAL", eg.y)],
                  [t("أعمق عجز", "Deepest"), fmt0(rows[0].v, 1), "%", cname(rows[0].cty) + " " + rows[0].y],
                  [t("أقل عجز", "Smallest"), fmt0(rows[rows.length - 1].v, 1), "%", cname(rows[rows.length - 1].cty) + " " + rows[rows.length - 1].y]]) +
        tbl([t("الدولة", "Country"), t("الرصيد % من الناتج", "Balance % of GDP"), t("السنة", "Year")], rows.map(function (r) { return [esc(cname(r.cty)), fmt0(r.v, 1), String(r.y)]; })),
      f: "rank = position of EGY in sort(FM_BAL asc)  /* most negative first */\nEGY = " + fmt0(eg.v, 2) + "% (" + eg.y + ") → " + eg.rank + " of " + rows.length,
      as: t("الترتيب من الأعمق عجزاً (الرقم الأكثر سلباً) للأقل. سنوات مختلفة بين الدول.",
            "Ranked from the deepest deficit (most negative) to the smallest. Years differ by country."),
      cn: t("مصر في المركز " + eg.rank + " من " + rows.length + " بعجز " + fmt0(eg.v, 1) + "% من الناتج (" + eg.y + "). " + (eg.rank <= 2 ? "ده من أعلى العجوزات في المجموعة." : "ده في النص أو أقل من النص في المجموعة."),
            "Egypt ranks " + eg.rank + " of " + rows.length + " with a deficit of " + fmt0(eg.v, 1) + "% of GDP (" + eg.y + "). " + (eg.rank <= 2 ? "That is among the largest deficits in the group." : "That is at or below the middle of the group."))
    };
  }});

ana({ sec: "fiscal", inds: ["FM_BAL"],
  t: ["أكبر تحسّن في العجز خلال ثلاث سنين", "The largest three-year improvement in the deficit"],
  s: ["أكبر فرق إيجابي بين العجز في سنة والعجز قبلها بثلاث سنين.", "The largest positive change between a year's deficit and the deficit three years earlier."],
  ex: { what: ["لكل سنة، بيقارن العجز بعجزه قبل ثلاث سنوات، ويطلع أكبر تحسّن وأكبر تدهور.",
               "For each year it compares the deficit with the deficit three years earlier, and finds the largest improvement and the largest deterioration."],
        ana: ["زي ما تقارن مصروفك الشهري بيه من تلات شهور: الفرق بيقول هل عدّلت سلوكك ولا لأ.",
              "Like comparing this month's spending with three months ago: the difference shows whether behaviour changed."],
        why: ["سنين التحسن الحاد هي اللي فيها قرارات مالية كبيرة، وهي اللي بتتكرر في التقارير الرسمية.",
              "Sharp improvement years are the ones with big fiscal decisions, and they are the ones official reports keep citing."] },
  run: function () {
    var ys = years("FM_BAL", "EGY").filter(function (y) { return y < PROJ_FROM; }), best = null, worst = null;
    ys.forEach(function (y) {
      var a = val("FM_BAL", "EGY", y - 3), b = val("FM_BAL", "EGY", y);
      if (a === null || b === null) return;
      var d = b - a;
      if (!best || d > best.d) best = { y: y, d: d, a: a, b: b };
      if (!worst || d < worst.d) worst = { y: y, d: d, a: a, b: b };
    });
    if (!best) return none("لا توجد بيانات كافية.", "Not enough data.");
    return {
      html: figs([[t("أكبر تحسّن", "Largest improvement"), sgn(best.d, 1), t("نقطة في 3 سنين", "pp in 3 years"), best.y - 3 + "→" + best.y],
                  [t("الرصيد قبل/بعد", "Balance before/after"), fmt0(best.a, 1) + " → " + fmt0(best.b, 1), "% " + t("من الناتج", "of GDP"), ""],
                  [t("أكبر تدهور", "Largest deterioration"), sgn(worst.d, 1), t("نقطة في 3 سنين", "pp in 3 years"), worst.y - 3 + "→" + worst.y]]),
      f: "Δ3(y) = FM_BAL(y) − FM_BAL(y−3)\nmax Δ3 = " + fmt0(best.d, 2) + " pp at " + best.y + "\nmin Δ3 = " + fmt0(worst.d, 2) + " pp at " + worst.y,
      as: t("المقارنة بين سنتين بنفس التعريف من نفس القاعدة؛ مفيش تعديل لمستوى النشاط الاقتصادي.",
            "The comparison is between two years on the same definition from the same database, with no adjustment for the level of activity."),
      cn: t("أكبر تحسّن في العجز حصل بين " + (best.y - 3) + " و" + best.y + " (" + sgn(best.d, 1) + " نقطة)، وأكبر تدهور بين " + (worst.y - 3) + " و" + worst.y + " (" + sgn(worst.d, 1) + " نقطة). الرقمين بيوصفوا الحركة، ومش بيقولوا إيه اللي سببها.",
            "The largest improvement came between " + (best.y - 3) + " and " + best.y + " (" + sgn(best.d, 1) + " points) and the largest deterioration between " + (worst.y - 3) + " and " + worst.y + " (" + sgn(worst.d, 1) + " points). Both describe the movement, not its cause.")
    };
  }});

ana({ sec: "fiscal", inds: ["FM_PBAL"],
  t: ["سنوات الفائض الأولي", "Years with a primary surplus"],
  s: ["عدد السنوات اللي كان فيها الرصيد الأولي موجب.", "The number of years with a positive primary balance."],
  ex: { what: ["بيعدّ السنوات اللي فيها الرصيد الأولي (قبل الفوائد) موجب، ويسمّيها.",
               "It counts the years when the primary balance (before interest) was positive and names them."],
        ana: ["زي ما تعرف إن مرتبك بيغطي مصاريفك الأساسية قبل قسط البيت: الرصيد الأولي بيقول ده.",
              "Like knowing your salary covers basic spending before the mortgage payment: the primary balance says that."],
        why: ["الفائض الأولي معناه إن العجز كله ناتج عن الفوائد القديمة، وده أهم فرق في نقاش استدامة الدين.",
              "A primary surplus means the whole deficit comes from past interest, which is the key distinction in debt-sustainability debates."] },
  run: function () {
    var ys = years("FM_PBAL", "EGY").filter(function (y) { return y < PROJ_FROM; });
    var pos = ys.filter(function (y) { return val("FM_PBAL", "EGY", y) > 0; });
    var b = LM("FM_PBAL", "EGY");
    if (!ys.length) return none("لا توجد بيانات.", "No data.");
    return {
      html: figs([[t("سنوات فائض أولي", "Years with a primary surplus"), String(pos.length), t("من " + ys.length, "of " + ys.length), pos.join(", ") || "—"],
                  [t("آخر سنة", "Latest"), fmt0(b.v, 1), "% " + t("من الناتج", "of GDP"), P("FM_PBAL", b.y)]]),
      f: "count = |{ y : FM_PBAL(y) > 0 }| = " + pos.length + " of " + ys.length,
      as: t("الرصيد الأولي بيستبعد الفوائد؛ موجب معناه إن الميزانية قبل الفوائد في فائض.",
            "The primary balance excludes interest; positive means the budget before interest is in surplus."),
      cn: t("مصر سجلت فائضاً أولياً في " + pos.length + " سنة من " + ys.length + " سنة مقاسة. " + (pos.length && pos.indexOf(b.y) >= 0 ? "وآخر سنة مقاسة منها في الفائض." : "وآخر سنة مقاسة مش منها."),
            "Egypt recorded a primary surplus in " + pos.length + " of " + ys.length + " measured years. " + (pos.length && pos.indexOf(b.y) >= 0 ? "The last measured year is one of them." : "The last measured year is not one of them."))
    };
  }});

ana({ sec: "fiscal", inds: ["FM_REV", "FM_EXP"],
  t: ["الإنفاق كبر أسرع من الإيرادات؟", "Did spending outgrow revenue?"],
  s: ["تغير الإيرادات والمصروفات بالنقاط المئوية من الناتج خلال عشر سنين.", "How revenue and spending moved in percentage points of GDP over ten years."],
  ex: { what: ["بيقارن تغير نسبة الإيرادات وتغير نسبة المصروفات من الناتج خلال عشر سنين.",
               "It compares the change in revenue's share of GDP with the change in spending's share over ten years."],
        ana: ["زي ما تقارن زيادة دخلك بزيادة مصاريفك في عشر سنين: لو المصاريف زادت أسرع، الفرق بيتراكم.",
              "Like comparing the growth of your income with your spending over ten years: if spending grew faster, the gap accumulates."],
        why: ["الفرق بين مسارين هو تفسير مسار العجز، وبيقول هل المشكلة في الدخل ولا في الصرف.",
              "The gap between the two paths explains the deficit's path and says whether the problem is income or spending."] },
  run: function () {
    var b = LM("FM_REV", "EGY"), y0 = b ? b.y - 10 : null;
    if (!b || !y0) return none("لا توجد بيانات كافية.", "Not enough data.");
    var r0 = latest("FM_REV", "EGY", y0), e0 = latest("FM_EXP", "EGY", y0), e1 = latest("FM_EXP", "EGY", b.y);
    if (!r0 || !e0 || !e1) return none("لا توجد بيانات كافية.", "Not enough data.");
    return {
      html: figs([[t("الإيرادات " + r0.y + "→" + b.y, "Revenue " + r0.y + "→" + b.y), sgn(b.v - r0.v, 1), t("نقطة", "pp"), fmt0(r0.v, 1) + "% → " + fmt0(b.v, 1) + "%"],
                  [t("المصروفات " + e0.y + "→" + e1.y, "Spending " + e0.y + "→" + e1.y), sgn(e1.v - e0.v, 1), t("نقطة", "pp"), fmt0(e0.v, 1) + "% → " + fmt0(e1.v, 1) + "%"],
                  [t("الفرق بين المسارين", "Gap between the paths"), sgn((b.v - r0.v) - (e1.v - e0.v), 1), t("نقطة", "pp"), t("محسوب", "computed")]]),
      f: "Δrevenue = revenue(" + b.y + ") − revenue(" + r0.y + ") = " + sgn(b.v - r0.v, 2) + " pp\nΔspending = spending(" + e1.y + ") − spending(" + e0.y + ") = " + sgn(e1.v - e0.v, 2) + " pp\ndifference = " + sgn((b.v - r0.v) - (e1.v - e0.v), 2) + " pp",
      as: t("المقارنة بين سنتين بنفس المصدر. التغير بالنقاط المئوية من الناتج، مش بالجنيه، فمش متأثر بالتضخم.",
            "The comparison is between two years from the same source. Changes are in percentage points of GDP, not pounds, so inflation does not distort them."),
      cn: t("في عشر سنين، الإيرادات تغيّرت " + sgn(b.v - r0.v, 1) + " نقطة والمصروفات " + sgn(e1.v - e0.v, 1) + " نقطة. " + ((b.v - r0.v) - (e1.v - e0.v) < 0 ? "المصروفات كبرت أسرع من الإيرادات، وده اللي وسّع العجز." : "الإيرادات كبرت أسرع من المصروفات، وده اللي ضيّق العجز."),
            "Over ten years revenue moved " + sgn(b.v - r0.v, 1) + " points and spending " + sgn(e1.v - e0.v, 1) + " points. " + ((b.v - r0.v) - (e1.v - e0.v) < 0 ? "Spending grew faster than revenue, which widened the deficit." : "Revenue grew faster than spending, which narrowed the deficit."))
    };
  }});
