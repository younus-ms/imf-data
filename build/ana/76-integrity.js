
/* ============================================================================
   Section 8 — Integrity of the numbers (103–108)
   ========================================================================== */
sec("integrity", "سلامة الأرقام", "Integrity of the numbers");

ana({ sec: "integrity", inds: ["BOP_REMIT", "ITG_X"],
  t: ["التحويلات مقابل الصادرات: مين بيجيب دولارات أكتر؟", "Remittances against exports: which brings more dollars?"],
  s: ["مقارنة سنوية بين المصدرين، وسنة التقاطع، والفرق الحالي.", "A yearly comparison of the two sources, the crossover year, and the current gap."],
  ex: { what: ["بيقارن التحويلات الشخصية بصادرات السلع كل سنة، ويطلع السنة اللي التحويلات عدّت فيها الصادرات، والفرق الحالي.",
               "It compares personal transfers with goods exports each year, finds the year remittances overtook exports, and the current gap."],
        ana: ["زي ما تقارن دخلك من الشغل بدخلك من الإيجار: الاتنين دخل، لكن واحد بيعتمد على حالة سوق والتاني على أصل ثابت.",
              "Like comparing your salary with your rental income: both are income, but one depends on the labour market and the other on a fixed asset."],
        why: ["لو التحويلات بقت أكبر من الصادرات، فمصدر العملة الصعبة الأساسي بقى خارج سيطرة السياسة الاقتصادية، وده بيغيّر شكل أي خطة.",
              "If remittances outgrow exports, the main source of hard currency sits outside economic policy, which changes the shape of any plan."] },
  run: function () {
    var rows = [];
    mYears("ITG_X", "EGY").forEach(function (y) {
      if (y < 2000) return;
      var x = val("ITG_X", "EGY", y), r = val("BOP_REMIT", "EGY", y);
      if (x === null || r === null) return;
      rows.push({ y: y, x: x, r: r });
    });
    if (rows.length < 8) return none("لا توجد سنوات كافية.", "Not enough years.");
    var last = rows[rows.length - 1];
    var cross = null;
    for (var i = 1; i < rows.length; i++) if (rows[i - 1].x >= rows[i - 1].r && rows[i].r > rows[i].x) cross = rows[i].y;
    var ahead = rows.filter(function (r) { return r.r > r.x; }).length;
    return {
      html: figs([[t("التحويلات " + last.y, "Remittances " + last.y), bn(last.r), t("دولار", "USD"), String(last.y)],
                  [t("الصادرات " + last.y, "Exports " + last.y), bn(last.x), t("دولار", "USD"), String(last.y)],
                  [t("الفرق", "Gap"), bn(last.r - last.x), t("دولار", "USD"), t("تحويلات − صادرات", "remittances − exports")],
                  [t("سنة التقاطع", "Crossover year"), cross ? String(cross) : "—", "", t("التحويلات عدّت الصادرات", "remittances passed exports")],
                  [t("سنوات التحويلات أكبر", "Years remittances were larger"), String(ahead), t("من " + rows.length, "of " + rows.length), t("من 2000", "since 2000")]]) +
        svgLine([{ label: t("التحويلات", "Remittances"), color: COLORS[0], pts: rows.map(function (r) { return [r.y, r.r]; }) },
                 { label: t("الصادرات السلعية", "Goods exports"), color: COLORS[2], pts: rows.map(function (r) { return [r.y, r.x]; }) }],
          { y0: rows[0].y, y1: last.y, dec: 0, scale: 1e9, aria: t("التحويلات والصادرات", "Remittances and exports") }),
      f: "gap(y) = BOP_REMIT(y) − ITG_X(y)\n" + last.y + ": " + bn(last.r) + " − " + bn(last.x) + " = " + bn(last.r - last.x) + "\ncrossover = " + (cross || "—") + "\nyears with remittances above exports = " + ahead + " of " + rows.length,
      as: t("التحويلات صافي دخل من العاملين بالخارج، والصادرات سلعية FOB. الاتنين بالدولار الجاري، والمقارنة بينهم مقارنة حجم مصادر عملة، مش مقارنة ربحية.",
            "Remittances are net income from workers abroad and exports are goods on an FOB basis. Both are in current dollars, and the comparison is of the size of two sources of currency, not of profitability."),
      cn: t("في " + last.y + " التحويلات " + bn(last.r) + " والصادرات " + bn(last.x) + "، فالتحويلات " + (last.r > last.x ? "أكبر" : "أصغر") + " بـ" + bn(Math.abs(last.r - last.x)) + ". التحويلات عدّت الصادرات في " + ahead + " سنة من " + rows.length + (cross ? "، وآخر تقاطع كان " + cross : "") + ". " + (last.r > last.x ? "ده بيحوّل مصدر العملة الصعبة الأساسي لحاجة مش مرتبطة بسياسة التصدير." : "الصادرات لسه المصدر الأكبر، لكن الفرق بينهم بقى صغير، فأي هبوط في الصادرات مش هيتغطى من التحويلات لوحدها."),
            "In " + last.y + " remittances were " + bn(last.r) + " and exports " + bn(last.x) + ", so remittances are " + (last.r > last.x ? "larger" : "smaller") + " by " + bn(Math.abs(last.r - last.x)) + ". Remittances exceeded exports in " + ahead + " of " + rows.length + " years" + (cross ? ", most recently in " + cross : "") + ". " + (last.r > last.x ? "That moves the main source of hard currency outside export policy." : "Exports remain the larger source, but the gap has narrowed, so a fall in exports would not be covered by remittances alone."))
    };
  }});

ana({ sec: "integrity", inds: ["BM", "FX", "RES"],
  t: ["الاحتياطي مقابل قيمة النقد الواسع بالدولار", "Reserves against the dollar value of broad money"],
  s: ["نسبة الاحتياطي لقيمة النقد الواسع بالدولار، ومقارنة 2015 بالآن.", "The reserve ratio to the dollar value of broad money, and 2015 against now."],
  ex: { what: ["بيحوّل النقد الواسع بالجنيه لدولارات بسعر الصرف، ويقسم الاحتياطي عليه، ويقارن السنوات.",
               "It converts broad money in pounds into dollars at the exchange rate, divides reserves by it, and compares the years."],
        ana: ["زي ما تقارن مدخراتك بالكاش اللي في بيتك: النسبة بتقول لو الناس قررت تحوّل فلوسها لعملة تانية، إيه اللي يقدر يغطيه البنك المركزي.",
              "Like comparing your savings with the cash in your house: the ratio says what the central bank can cover if people decide to switch into another currency."],
        why: ["النسبة دي بتقيس الثقة: كل ما تقل، كل ما كان الاحتياطي أقل قدرة على مواجهة تحويل مدخرات بالجنيه لعملة أجنبية.",
              "The ratio measures confidence: the lower it is, the less the reserves can meet a shift of pound savings into foreign currency."] },
  run: function () {
    function ratio(y) {
      var bm = val("BM", "EGY", y), fx = val("FX", "EGY", y), res = val("RES", "EGY", y);
      if (bm === null || !fx || res === null || !res) return null;
      return { usd: bm / fx, ratio: res / (bm / fx) * 100 };
    }
    var a = ratio(2015), b = ratio(2025);
    if (!a || !b) return none("لا توجد بيانات للسنتين.", "No data for both years.");
    return {
      html: figs([[t("النقد الواسع بالدولار 2015", "Broad money in dollars 2015"), bn(a.usd), t("دولار", "USD"), t("BM ÷ FX", "BM ÷ FX")],
                  [t("النقد الواسع بالدولار 2025", "Broad money in dollars 2025"), bn(b.usd), t("دولار", "USD"), t("BM ÷ FX", "BM ÷ FX")],
                  [t("تغطية الاحتياطي 2015", "Reserve cover 2015"), fmt0(a.ratio, 1), "%", t("محسوب", "computed")],
                  [t("تغطية الاحتياطي 2025", "Reserve cover 2025"), fmt0(b.ratio, 1), "%", t("محسوب", "computed")],
                  [t("الفرق", "Change"), sgn(b.ratio - a.ratio, 1), t("نقطة مئوية", "pp"), t("محسوب", "computed")]]) +
        svgLine([{ label: t("تغطية الاحتياطي للنقد الواسع", "Reserves against broad money"), color: COLORS[3], pts: (function () {
          var pts = [];
          for (var y = 2004; y <= 2025; y++) { var r = ratio(y); if (r) pts.push([y, r.ratio]); }
          return pts;
        })() }], { y0: 2004, y1: 2025, dec: 1, aria: t("تغطية النقد الواسع", "Broad money cover") }),
      f: "money_usd(y) = BM(y) ÷ FX(y)\ncover(y) = RES(y) ÷ money_usd(y) × 100\n2015: " + bn(val("RES", "EGY", 2015)) + " ÷ " + bn(a.usd) + " = " + fmt0(a.ratio, 2) + "%\n2025: " + bn(val("RES", "EGY", 2025)) + " ÷ " + bn(b.usd) + " = " + fmt0(b.ratio, 2) + "%",
      as: t("النقد الواسع مؤشر مخزون بالجنيه، وسعر الصرف متوسط سنوي. التغطية دي مقارنة مخزون بمخزون، مش مقياس سيولة فورية لأن جزء من النقد مش قابل للتحويل في يوم.",
            "Broad money is a pound stock and the exchange rate is an annual average. This is a stock-to-stock comparison, not a measure of immediate liquidity, because part of the money is not convertible in a day."),
      cn: t("تغطية الاحتياطي لقيمة النقد الواسع بالدولار " + (b.ratio < a.ratio ? "نزلت" : "زادت") + " من " + fmt0(a.ratio, 1) + "% سنة 2015 إلى " + fmt0(b.ratio, 1) + "% سنة 2025، " + sgn(b.ratio - a.ratio, 1) + " نقطة. " + (b.ratio < a.ratio ? "يعني الاحتياطي بقى يغطي نسبة أقل من المدخرات بالجنيه لو اتجهت للدولار، وده مصدر قلق في أوقات الضغط على العملة." : "يعني الاحتياطي بقى يغطي نسبة أكبر من المدخرات بالجنيه، وده بيقلل احتمال أزمة عملة عند أي صدمة."),
            "Reserves cover of the dollar value of broad money " + (b.ratio < a.ratio ? "fell" : "rose") + " from " + fmt0(a.ratio, 1) + "% in 2015 to " + fmt0(b.ratio, 1) + "% in 2025, " + sgn(b.ratio - a.ratio, 1) + " points. " + (b.ratio < a.ratio ? "The reserves now cover a smaller share of pound savings if they move into dollars, which is a concern when the currency is under pressure." : "The reserves now cover a larger share of pound savings, which lowers the risk of a currency crisis after a shock."))
    };
  }});

ana({ sec: "integrity", inds: ["RES", "BOP_CAB"],
  t: ["الاحتياطي بيكفي كام سنة عجز؟", "How many years of deficit do the reserves fund?"],
  s: ["الاحتياطي مقسوماً على عجز الحساب الجاري، 2015 مقابل الآن.", "Reserves divided by the current-account deficit, 2015 against now."],
  ex: { what: ["بيقسم الاحتياطي على عجز الحساب الجاري في السنة، ويطلع كام سنة يقدر يغطي نفس العجز لو استمر.",
               "It divides reserves by that year's current-account deficit, giving how many years the same deficit could be covered."],
        ana: ["زي ما تحسب مدخراتك مقسومة على العجز الشهري في ميزانيتك: الناتج هو عدد الشهور اللي تصمد فيها.",
              "Like dividing your savings by your monthly budget shortfall: the result is how many months you last."],
        why: ["الاحتياطي لوحده رقم، ومقسوماً على العجز بيبقى مدة، والمدة هي اللي بتحدد حجم الضغط على العملة.",
              "Reserves alone are a number; divided by the deficit they become a duration, and the duration sets the pressure on the currency."] },
  run: function () {
    function years2(y) {
      var res = val("RES", "EGY", y), cab = val("BOP_CAB", "EGY", y);
      if (res === null || cab === null || cab >= 0) return null;
      return res / Math.abs(cab);
    }
    var a = years2(2015), b = years2(2025);
    if (a === null || b === null) return none("لا توجد بيانات للسنتين.", "No data for both years.");
    var rows = [];
    mYears("BOP_CAB", "EGY").forEach(function (y) {
      if (y < 2010) return;
      var v = years2(y);
      if (v !== null) rows.push({ y: y, v: v });
    });
    var lo = rows.slice().sort(function (x, z) { return x.v - z.v; })[0];
    return {
      html: figs([[t("2015", "2015"), fmt0(a, 1), t("سنة", "years"), bn(val("RES", "EGY", 2015)) + " ÷ " + bn(Math.abs(val("BOP_CAB", "EGY", 2015)))],
                  [t("2025", "2025"), fmt0(b, 1), t("سنة", "years"), bn(val("RES", "EGY", 2025)) + " ÷ " + bn(Math.abs(val("BOP_CAB", "EGY", 2025)))],
                  [t("أقل مدة", "Shortest span"), fmt0(lo.v, 1), t("سنة", "years"), String(lo.y)],
                  [t("الفرق", "Change"), sgn(b - a, 1), t("سنة", "years"), t("محسوب", "computed")]]) +
        svgBars(rows.map(function (r) { return { label: String(r.y), v: r.v, year: r.y, color: COLORS[1] }; }), { dec: 1, ml: 70, aria: t("سنوات تغطية العجز", "Years of deficit cover") }),
      f: "span(y) = RES(y) ÷ |BOP_CAB(y)|\n2015: " + bn(val("RES", "EGY", 2015)) + " ÷ " + bn(Math.abs(val("BOP_CAB", "EGY", 2015))) + " = " + fmt0(a, 2) + " years\n2025: " + bn(val("RES", "EGY", 2025)) + " ÷ " + bn(Math.abs(val("BOP_CAB", "EGY", 2025))) + " = " + fmt0(b, 2) + " years",
      as: t("الحساب بيفترض إن العجز يفضل بنفس الحجم وإن مفيش تدفقات داخلة تانية، فهو حد أدنى للمدة مش توقع. السنوات اللي فيها فائض حساب جاري مستبعدة.",
            "The calculation assumes the deficit stays the same size and no other inflows arrive, so it is a lower bound on the duration, not a forecast. Years with a current-account surplus are excluded."),
      cn: t("الاحتياطي يغطي " + fmt0(b, 1) + " سنة من عجز 2025 مقابل " + fmt0(a, 1) + " سنة من عجز 2015. " + (b < a ? "المدة اتقصرت، يعني نفس العجز بقى بياكل الاحتياطي أسرع." : "المدة طالت، يعني الاحتياطي بقى أقدر على تغطية نفس العجز.") + " أقل مدة في الفترة كانت " + fmt0(lo.v, 1) + " سنة في " + lo.y + ".",
            "Reserves cover " + fmt0(b, 1) + " years of the 2025 deficit against " + fmt0(a, 1) + " years of the 2015 deficit. " + (b < a ? "The span shortened, so the same deficit now consumes reserves faster." : "The span lengthened, so reserves now cover the same deficit for longer.") + " The shortest span was " + fmt0(lo.v, 1) + " years in " + lo.y + ".")
    };
  }});

ana({ sec: "integrity", inds: ["CPI_INFL", "FX", "RES", "WEO_GDP"],
  t: ["أنهي مؤشر مغطي كل الدول وأنهي لأ؟", "Which indicator covers every country and which does not?"],
  s: ["عدد الدول اللي عندها بيانات في كل مؤشر، والمؤشرات الناقصة.", "How many countries have data for each indicator, and the ones that fall short."],
  ex: { what: ["بيعدّ لكل مؤشر كام دولة عندها بيانات، وكام قيمة، ويرتب المؤشرات من الأكمل للأقل، ويسمّي الناقص.",
               "For each indicator it counts how many countries have data and how many values, ranks indicators from fullest to thinnest, and names the short ones."],
        ana: ["زي ما تراجع جدول فيه صفوف فاضية قبل ما تحسب متوسط: الصف الفاضي بيغيّر المتوسط من غير ما تحس.",
              "Like checking a table for empty rows before averaging: an empty row changes the average without your noticing."],
        why: ["مؤشر موجود لدولتين بس مش ممكن يتبني عليه مقارنة بين الثمانية، وأي ترتيب فيه بيبقى غير مكتمل.",
              "An indicator available for two countries cannot support an eight-country comparison, and any ranking on it is incomplete."] },
  run: function () {
    var rows = [];
    CODES.forEach(function (code) {
      var n = 0, cells = 0;
      CTC.forEach(function (c) { var m = years(code, c).length; if (m) n++; cells += m; });
      rows.push({ code: code, n: n, cells: cells });
    });
    rows.sort(function (a, b) { return b.n - a.n || b.cells - a.cells; });
    var full = rows.filter(function (r) { return r.n === CTC.length; }).length;
    var thin = rows.filter(function (r) { return r.n <= 2; });
    return {
      html: figs([[t("مؤشرات كاملة", "Full-coverage indicators"), String(full), t("من " + CODES.length, "of " + CODES.length), t("كل الدول", "all countries")],
                  [t("مؤشرات لدولتين أو أقل", "Indicators with two countries or fewer"), String(thin.length), t("مؤشر", "indicators"), thin.map(function (r) { return r.code; }).join(", ") || "—"],
                  [t("أقل تغطية", "Thinnest coverage"), thin.length ? nd(thin[0].code) : "—", thin.length ? thin[0].n + " " + t("دولة", "countries") : "", t("مؤشر", "indicator")],
                  [t("أكمل مؤشر", "Fullest indicator"), nd(rows[0].code), rows[0].cells + " " + t("قيمة", "values"), rows[0].n + " " + t("دولة", "countries")]]) +
        tbl([t("المؤشر", "Indicator"), t("الدول", "Countries"), t("القيم", "Values")],
          rows.map(function (r) { return [nd(r.code) + " " + esc(iname(r.code)), String(r.n) + " / " + CTC.length, String(r.cells)]; })),
      f: "countries(code) = |{ c : years(code, c) not empty }|\nfull-coverage indicators = " + full + " of " + CODES.length + "\nthin indicators (≤ 2 countries) = " + thin.length,
      as: t("العدد بيعدّ الدول اللي عندها سنة واحدة على الأقل، مش اكتمال السنوات. مؤشر بسنوات قليلة لدولة واحدة ممكن يظهر كامل التغطية بالتعريف ده.",
            "The count checks whether a country has at least one year, not whether its years are complete. An indicator with a few years for one country can look fully covered under this definition."),
      cn: t(CODES.length + " مؤشر، منهم " + full + " مغطيين كل الدول و" + thin.length + " عندهم دولتين أو أقل" + (thin.length ? " (" + thin.map(function (r) { return r.code; }).join(", ") + ")" : "") + "، والباقي بينهم. أي تحليل بيقارن الثمانية على المؤشرات الناقصة لازم يقول إن المقارنة جزئية، وده اللي بيحصل في تحليل الدين العام.",
            "Of " + CODES.length + " indicators, " + full + " cover every country and " + thin.length + " have two countries or fewer" + (thin.length ? " (" + thin.map(function (r) { return r.code; }).join(", ") + ")" : "") + ". Any analysis comparing the eight on the thin indicators must say the comparison is partial, as the public-debt analysis does.")
    };
  }});

ana({ sec: "integrity", inds: ["WEO_GDPG", "FM_BAL"],
  t: ["صدمة 2020: النمو والعجز مع بعض في الثمانية", "The 2020 shock: growth and the deficit together across the eight"],
  s: ["نمو 2020 وتغير العجز لكل دولة في جدول واحد.", "2020 growth and the deficit change for each country in one table."],
  ex: { what: ["بياخد نمو 2020 وتغير نسبة العجز من 2019 لـ2020 لكل دولة، ويعرضهم جنب بعض عشان تشوف اللي انكمش أكتر واللي وسّع أكتر.",
               "It takes 2020 growth and the change in the deficit ratio from 2019 to 2020 for each country, side by side, so the deepest contraction and the widest widening are visible."],
        ana: ["زي ما تشوف في نفس الشهر مين خسر شغله ومين استدان: صدمة واحدة وردود مختلفة.",
              "Like seeing in the same month who lost work and who borrowed: one shock and different responses."],
        why: ["مقارنة الرد بالفعل بتقول مين كان عنده مساحة ومين اضطر يستدين، وده الفرق بين مرونة وضعف.",
              "Comparing response with outcome shows who had room and who had to borrow, which is the difference between resilience and fragility."] },
  run: function () {
    var rows = [];
    CTC.forEach(function (c) {
      var g = val("WEO_GDPG", c, 2020), b0 = val("FM_BAL", c, 2019), b1 = val("FM_BAL", c, 2020);
      if (g === null || b0 === null || b1 === null) return;
      rows.push({ cty: c, g: g, d: b1 - b0 });
    });
    if (rows.length < 5) return none("لا توجد بيانات كافية لسنة 2020.", "Not enough data for 2020.");
    rows.sort(function (a, b) { return a.g - b.g; });
    var neg = rows.filter(function (r) { return r.g < 0; }).length;
    var both = rows.filter(function (r) { return r.g < 0 && r.d < 0; }).length;
    return {
      html: figs([[t("دول انكمشت", "Countries that contracted"), String(neg) + " / " + rows.length, "", "2020"],
                  [t("انكمشت ووسّعت العجز", "Contracted and widened the deficit"), String(both) + " / " + rows.length, "", t("رد نمطي", "the common response")],
                  [t("أعمق انكماش", "Deepest contraction"), esc(cname(rows[0].cty)), fmt0(rows[0].g, 1) + "%", "2020"],
                  [t("أوسع توسع في العجز", "Widest deficit widening"), esc(cname(rows.slice().sort(function (a, b) { return a.d - b.d; })[0].cty)), sgn(rows.slice().sort(function (a, b) { return a.d - b.d; })[0].d, 1) + " pp", "2019→2020"]]) +
        tbl([t("الدولة", "Country"), t("نمو 2020 %", "2020 growth %"), t("تغير العجز (نقطة)", "Deficit change (pp)"), t("الاتجاه", "Pattern")],
          rows.map(function (r) {
            return [cname(r.cty), fmt0(r.g, 1), sgn(r.d, 1), (r.g < 0 && r.d < 0) ? t("انكماش + توسع", "contraction + widening") : t("حالة مختلفة", "different pattern")];
          })),
      f: "Δdeficit = FM_BAL(2020) − FM_BAL(2019)\ncontracted = " + neg + " of " + rows.length + "\ncontracted and widened = " + both + " of " + rows.length,
      as: t("سنة 2020 هي سنة الجائحة، والانكماش العالمي فيها سبب خارجي مش سياسة محلية. الجدول وصفي، ومش بيقيّم قرار أي دولة.",
            "2020 is the pandemic year and the global contraction was an external cause, not local policy. The table is descriptive and does not judge any country's decision."),
      cn: t("في 2020 انكمش " + neg + " من " + rows.length + " دولة، و" + both + " منهم وسّعوا العجز في نفس الوقت. أعمق انكماش كان " + cname(rows[0].cty) + " بـ" + fmt0(rows[0].g, 1) + "%. يعني الصدمة كانت عامة، والرد المالي كان عام كمان، والفرق بين الدول في الحجم مش في الاتجاه.",
            "In 2020, " + neg + " of " + rows.length + " countries contracted and " + both + " of them widened the deficit at the same time. The deepest contraction was " + cname(rows[0].cty) + " at " + fmt0(rows[0].g, 1) + "%. The shock was common and so was the fiscal response; countries differed in size, not in direction.")
    };
  }});

ana({ sec: "integrity", inds: ["CPI_INFL", "FM_BAL", "WEO_DEBT", "WEO_GDPG", "WEO_UNEMP", "BOP_CAB", "WEO_GDP"],
  t: ["أوسع فجوة بين مصر ووسيط الثمانية في ستة مؤشرات", "Egypt's widest gap to the peer median on six indicators"],
  s: ["الفرق عن الوسيط في ستة مؤشرات، مرتباً بحجم الفجوة النسبية.", "The gap to the median on six indicators, ranked by relative size."],
  ex: { what: ["لكل مؤشر من ستة، بيحسب قيمة مصر ووسيط السبع، والفرق، ويحوّل الفرق لنسبة من الوسيط عشان الترتيب يبقى عادل بين مؤشرات بوحدات مختلفة.",
               "For each of six indicators it computes Egypt's value and the seven-country median, the gap, and the gap as a share of the median so indicators in different units can be ranked fairly."],
        ana: ["زي ما تقارن نفسك بمتوسط زمايلك في ستة امتحانات بوحدات مختلفة: الفرق الخام مش كفاية، لازم تعرف نسبته من المتوسط.",
              "Like comparing yourself with the class average across six exams in different units: the raw gap is not enough, you need it as a share of the average."],
        why: ["الترتيب ده بيقول فين مصر أبعد عن محيطها، وده اللي بيوجه أي مقارنة أو حكم نسبي.",
              "The ranking says where Egypt sits furthest from its neighbourhood, which is what any relative judgement turns on."] },
  run: function () {
    var list = [["CPI_INFL", "low"], ["FM_BAL", "high"], ["WEO_DEBT", "low"], ["WEO_GDPG", "high"], ["WEO_UNEMP", "low"], ["BOP_CAB", "high"]];
    var rows = [];
    list.forEach(function (p) {
      var code = p[0], L = LM(code, "EGY");
      if (!L) return;
      var y = L.y, others = [];
      CTC.forEach(function (c) {
        if (c === "EGY" || isBreak(code, c, y)) return;
        var v = val(code, c, y);
        if (v !== null) others.push(v);
      });
      if (others.length < 3) return;
      var med = median(others);
      var gap = L.v - med;
      var rel = med !== 0 ? gap / Math.abs(med) * 100 : null;
      rows.push({ code: code, y: y, v: L.v, med: med, gap: gap, rel: rel, dir: p[1] });
    });
    if (rows.length < 4) return none("لا توجد مؤشرات كافية.", "Not enough indicators.");
    var worst = rows.slice().sort(function (a, b) { return Math.abs(b.rel) - Math.abs(a.rel); })[0];
    return {
      html: figs([[t("عدد المؤشرات", "Indicators compared"), String(rows.length), "", t("آخر سنة مقاسة", "latest measured year")],
                  [t("أوسع فجوة نسبية", "Widest relative gap"), nd(worst.code), sgn(worst.rel, 0) + "%", esc(iname(worst.code))],
                  [t("قيمة مصر فيه", "Egypt's value"), fmt0(worst.v, 1), "", t("الوسيط", "median") + " " + fmt0(worst.med, 1)],
                  [t("الفرق الخام", "Raw gap"), sgn(worst.gap, 1), t("وحدة المؤشر", "indicator units"), String(worst.y)]]) +
        tbl([t("المؤشر", "Indicator"), t("السنة", "Year"), t("مصر", "Egypt"), t("وسيط السبع", "Median of seven"), t("الفرق", "Gap"), t("الفرق % من الوسيط", "Gap % of median")],
          rows.map(function (r) { return [nd(r.code) + " " + esc(iname(r.code)), String(r.y), fmt0(r.v, 1), fmt0(r.med, 1), sgn(r.gap, 1), r.rel === null ? "—" : sgn(r.rel, 0)]; })),
      f: "gap = Egypt − peer median\nrelative = gap ÷ |median| × 100\nwidest: " + worst.code + " = (" + fmt0(worst.v, 2) + " − " + fmt0(worst.med, 2) + ") ÷ " + fmt0(Math.abs(worst.med), 2) + " × 100 = " + sgn(worst.rel, 1) + "%",
      as: t("كل مؤشر بيتقارن في آخر سنة مقاسة لمصر، والوسيط من الدول اللي عندها قيمة في نفس السنة بعد استبعاد سنوات كسر السلسلة. الفرق النسبي على وسيط قريب من الصفر بيكبر بسرعة، فقراءة الرقم لازم تكون مع الفرق الخام.",
            "Each indicator is compared in Egypt's last measured year, with the median taken from countries that have a value in that same year. A relative gap on a median near zero inflates quickly, so the figure has to be read with the raw gap."),
      cn: t("أوسع فجوة نسبية لمصر عن وسيط الثمانية في " + iname(worst.code) + " (" + worst.code + "): " + fmt0(worst.v, 1) + " مقابل وسيط " + fmt0(worst.med, 1) + "، يعني " + sgn(worst.rel, 0) + "% من الوسيط. الفجوة دي هي أهم نقطة اختلاف عن المحيط في المؤشرات الستة، والباقي أقرب.",
            "Egypt's widest relative gap to the peer median is in " + iname(worst.code) + " (" + worst.code + "): " + fmt0(worst.v, 1) + " against a median of " + fmt0(worst.med, 1) + ", which is " + sgn(worst.rel, 0) + "% of the median. That gap is the sharpest difference from the neighbourhood across the six indicators; the rest are closer.")
    };
  }});
