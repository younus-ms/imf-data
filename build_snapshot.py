#!/usr/bin/env python3
"""IMF Data snapshot builder — Egypt + 7 comparison countries.
Pulls each indicator with an explicit SDMX dimension key from api.imf.org,
stores the raw XML under data/raw/ and the parsed series in data/snapshot.json.
No value is filled, interpolated or estimated here: what the API returns is what is stored.
"""
import json, os, re, time, urllib.request, urllib.error, datetime, hashlib

API = "https://api.imf.org/external/sdmx/2.1"
OUT = "data"
RAW = os.path.join(OUT, "raw")

COUNTRIES = [
    ("EGY", "مصر", "Egypt"),
    ("SAU", "السعودية", "Saudi Arabia"),
    ("MAR", "المغرب", "Morocco"),
    ("JOR", "الأردن", "Jordan"),
    ("TUR", "تركيا", "Türkiye"),
    ("ZAF", "جنوب أفريقيا", "South Africa"),
    ("LBY", "ليبيا", "Libya"),
    ("SDN", "السودان", "Sudan"),
]

# code, agency, dataflow, key template ({C} = country list), label ar/en, unit ar/en, decimals, projection flag
SPECS = [
 dict(code="CPI_INFL", ag="IMF.STA", fl="CPI", key="{C}.CPI._T.YOY_PCH_PA_PT.A",
      ar="معدل التضخم السنوي (متوسط سنوي)", en="Annual inflation, period-average % change",
      unit_ar="% في السنة", unit_en="% per year", dec=1,
      dims_ar="الرقم القياسي لأسعار المستهلك، كل السلع (_T)، متوسط سنوي، سنوي",
      dims_en="CPI, all items (_T), period average, annual",
      def_ar="نسبة الزيادة في أسعار سلة السلع والخدمات التي تستهلكها الأسر، محسوبة من الرقم القياسي لأسعار المستهلك كمتوسط سنوي مقابل السنة السابقة.",
      def_en="The percentage increase in the prices of the basket of goods and services households buy, computed from the consumer price index as an annual average against the previous year.",
      note_ar="الرقم منشور من صندوق النقد داخل مجموعة أسعار المستهلك (CPI) ومعلَّم كسلسلة تابعة لـIFS.",
      note_en="Published by the IMF inside the Consumer Price Index dataset and flagged as an IFS series."),
 dict(code="CPI_IX", ag="IMF.STA", fl="CPI", key="{C}.CPI._T.IX.A",
      ar="الرقم القياسي لأسعار المستهلك (2018=100)", en="Consumer price index (2018=100)",
      unit_ar="رقم قياسي", unit_en="index", dec=1,
      dims_ar="كل السلع (_T)، رقم قياسي، متوسط سنوي، سنة الأساس 2018",
      dims_en="all items (_T), index, period average, reference year 2018",
      def_ar="مستوى الأسعار مقارنة بسنة أساس 2018 = 100. الرقم 150 معناه إن الأسعار زادت 50% عن مستوى 2018.",
      def_en="The price level relative to the 2018 base year = 100. A value of 150 means prices are 50% above their 2018 level.",
      note_ar="سنة الأساس في هذه المجموعة 2018؛ أي مقارنة عبر السنين تستخدم نفس الأساس.",
      note_en="The reference year in this dataset is 2018; any comparison across years uses that same base."),
 dict(code="FX", ag="IMF.STA", fl="ER", key="{C}.XDC_USD.PA_RT.A",
      ar="سعر الصرف: العملة المحلية لكل دولار (متوسط سنوي)", en="Exchange rate: domestic currency per US dollar (annual average)",
      unit_ar="عملة محلية لكل دولار", unit_en="domestic currency per USD", dec=2,
      dims_ar="العملة المحلية مقابل الدولار (XDC_USD)، متوسط الفترة، سنوي",
      dims_en="domestic currency per USD (XDC_USD), period average, annual",
      def_ar="كم وحدة من العملة المحلية تساوي دولاراً واحداً في المتوسط خلال السنة. الرقم الأعلى معناه عملة أضعف مقابل الدولار.",
      def_en="How many units of the domestic currency one US dollar bought on average during the year. A higher number means a weaker currency against the dollar.",
      note_ar="من مجموعة أسعار الصرف، ومعلَّم كسلسلة تابعة لـIFS.",
      note_en="From the Exchange Rates dataset, flagged as an IFS series."),
 dict(code="RES", ag="IMF.STA", fl="IL", key="{C}.TRGMV_REVS.USD.A",
      ar="الاحتياطيات الرسمية (الذهب بسعر السوق)", en="Official reserve assets (gold at market value)",
      unit_ar="دولار", unit_en="USD", dec=0,
      dims_ar="إجمالي الاحتياطيات، الذهب بسعر السوق، بالدولار، سنوي",
      dims_en="total reserves, gold at market value, USD, annual",
      def_ar="الأصول الخارجية التي يحتفظ بها البنك المركزي ويقدر يستخدمها لسداد الواردات أو الدفاع عن العملة، بالدولار.",
      def_en="The foreign assets the central bank holds and can use to pay for imports or defend the currency, in US dollars.",
      note_ar="من مجموعة السيولة الدولية (IL)، وهي جزء من عائلة IFS.",
      note_en="From the International Liquidity dataset (IL), part of the IFS family."),
 dict(code="BM", ag="IMF.STA", fl="MFS_MA", key="{C}.BM_MAI.XDC.A",
      ar="عرض النقد الواسع", en="Broad money",
      unit_ar="عملة محلية", unit_en="domestic currency", dec=0,
      dims_ar="عرض النقد الواسع (BM_MAI)، بالعملة المحلية، سنوي",
      dims_en="broad money (BM_MAI), domestic currency, annual",
      def_ar="النقد المتداول زائد الودائع التي تقبلها البنوك، أي إجمالي النقود المتاحة في الاقتصاد بالعملة المحلية.",
      def_en="Currency in circulation plus the deposits banks accept: the total money available in the economy in domestic currency.",
      note_ar="بالعملة المحلية، فالأرقام الاسمية تكبر مع التضخم؛ لذلك لا تُقارن بالدولار مباشرة.",
      note_en="In domestic currency, so nominal amounts grow with inflation; they are not compared with dollar amounts directly."),
 dict(code="FM_REV", ag="IMF.FAD", fl="FM", key="{C}.G1_S13_POGDP_PT.A",
      ar="إيرادات الحكومة العامة (% من الناتج)", en="General government revenue (% of GDP)",
      unit_ar="% من الناتج", unit_en="% of GDP", dec=1,
      dims_ar="الإيرادات، الحكومة العامة (S13)، نسبة من الناتج المحلي، سنوي",
      dims_en="revenue, general government (S13), percent of GDP, annual",
      def_ar="كل ما تحصله الحكومة العامة (ضرائب، رسوم، عوائد) كنسبة من حجم الاقتصاد. النسبة تسمح بمقارنة دول بأحجام اقتصادية مختلفة.",
      def_en="Everything general government collects (taxes, fees, returns) as a share of the size of the economy. The ratio lets countries of different size be compared.",
      note_ar="من قاعدة Fiscal Monitor التابعة لإدارة المالية العامة بالصندوق، وتشمل سنوات إسقاط من 2026.",
      note_en="From the IMF Fiscal Affairs Department's Fiscal Monitor database; it includes projection years from 2026."),
 dict(code="FM_EXP", ag="IMF.FAD", fl="FM", key="{C}.G2M_S13_POGDP_PT.A",
      ar="مصروفات الحكومة العامة (% من الناتج)", en="General government expenditure (% of GDP)",
      unit_ar="% من الناتج", unit_en="% of GDP", dec=1,
      dims_ar="المصروفات، الحكومة العامة (S13)، نسبة من الناتج المحلي، سنوي",
      dims_en="expenditure, general government (S13), percent of GDP, annual",
      def_ar="كل ما تنفقه الحكومة العامة (رواتب، دعم، فوائد، استثمار) كنسبة من حجم الاقتصاد.",
      def_en="Everything general government spends (wages, subsidies, interest, investment) as a share of the size of the economy.",
      note_ar="نفس مصدر الإيرادات، فيمكن طرح الاثنين ومقارنة الناتج بالرصيد المنشور.",
      note_en="Same source as revenue, so the two can be subtracted and compared with the published balance."),
 dict(code="FM_BAL", ag="IMF.FAD", fl="FM", key="{C}.GNLB_S13_POGDP_PT.A",
      ar="صافي الإقراض/الاقتراض للحكومة العامة (% من الناتج)", en="General government net lending/borrowing (% of GDP)",
      unit_ar="% من الناتج", unit_en="% of GDP", dec=1,
      dims_ar="صافي الإقراض (+) أو الاقتراض (−)، الحكومة العامة، نسبة من الناتج، سنوي",
      dims_en="net lending (+) / net borrowing (−), general government, percent of GDP, annual",
      def_ar="الفرق بين إيرادات الحكومة ومصروفاتها في السنة. الرقم السالب معناه عجز يُموَّل بالاقتراض.",
      def_en="The difference between what government took in and what it spent in the year. A negative number is a deficit financed by borrowing.",
      note_ar="هذا هو «العجز» المستخدم في كل التحليلات المالية هنا؛ مكتوب باسمه الرسمي.",
      note_en="This is the deficit used in every fiscal analysis here, under its official name."),
 dict(code="FM_PBAL", ag="IMF.FAD", fl="FM", key="{C}.GPB_S13_POGDP_PT.A",
      ar="الرصيد الأولي للحكومة العامة (% من الناتج)", en="General government primary balance (% of GDP)",
      unit_ar="% من الناتج", unit_en="% of GDP", dec=1,
      dims_ar="صافي الإقراض/الاقتراض الأولي (قبل الفوائد)، نسبة من الناتج، سنوي",
      dims_en="primary net lending/borrowing (before interest), percent of GDP, annual",
      def_ar="نفس رصيد الحكومة لكن بعد استبعاد مدفوعات الفوائد على الدين. بيقول هل الميزانية متوازنة قبل تكلفة الدين القديم.",
      def_en="The same government balance but excluding interest payments on the debt. It shows whether the budget balances before the cost of past borrowing.",
      note_ar="الفرق بين الرصيد الكلي والأولي هو فاتورة الفوائد، وهو محسوب في التحليلات لا منشور.",
      note_en="The gap between the overall and primary balances is the interest bill; it is computed in the analyses, not published."),
 dict(code="GDD_GG", ag="IMF.FAD", fl="GDD", key="{C}.FL_S13_POGDP_PT.A",
      ar="إجمالي دين الحكومة العامة (% من الناتج)", en="General government gross debt (% of GDP)",
      unit_ar="% من الناتج", unit_en="% of GDP", dec=1,
      dims_ar="أدوات الدين، الحكومة العامة (S13)، نسبة من الناتج، سنوي",
      dims_en="debt instruments, general government (S13), percent of GDP, annual",
      def_ar="كل ما على الحكومة العامة من ديون (محلية وخارجية) في نهاية السنة، كنسبة من حجم الاقتصاد. مش صافي الأصول.",
      def_en="Everything general government owes (domestic and foreign) at the end of the year, as a share of the economy. It is gross, not net of assets.",
      note_ar="من قاعدة الدين العالمي (GDD) التي تبني سلاسل طويلة وتذكر مصدر كل فترة.",
      note_en="From the Global Debt Database (GDD), which builds long series and names the source for each period."),
 dict(code="GDD_PRIV", ag="IMF.FAD", fl="GDD", key="{C}.F3T4_PS_POGDP_PT.A",
      ar="دين القطاع الخاص (% من الناتج)", en="Private sector debt (% of GDP)",
      unit_ar="% من الناتج", unit_en="% of GDP", dec=1,
      dims_ar="أوراق الدين والقروض، القطاع الخاص، نسبة من الناتج، سنوي",
      dims_en="debt securities and loans, private sector, percent of GDP, annual",
      def_ar="ديون الأسر والشركات غير المالية (قروض وأوراق دين) كنسبة من الناتج. مش دين الحكومة.",
      def_en="Debt of households and non-financial companies (loans and debt securities) as a share of GDP. It is not government debt.",
      note_ar="متاح لمصر وبعض الدول فقط في هذه القاعدة؛ الفراغات مذكورة في التطبيق.",
      note_en="Available for Egypt and only some of the comparison countries in this database; gaps are named in the app."),
 dict(code="GDP_XDC", ag="IMF.FAD", fl="GDD", key="{C}.B1GQ_V_XDC.A",
      ar="الناتج المحلي الإجمالي بالأسعار الجارية (العملة المحلية)", en="GDP at current prices (domestic currency)",
      unit_ar="عملة محلية", unit_en="domestic currency", dec=0,
      dims_ar="الناتج المحلي الإجمالي، أسعار جارية، بالعملة المحلية، سنوي",
      dims_en="GDP, current prices, domestic currency, annual",
      def_ar="قيمة كل ما أُنتج في الاقتصاد في السنة بأسعار تلك السنة، بالعملة المحلية. هو المقام في كل نسب «% من الناتج».",
      def_en="The value of everything produced in the economy that year at that year's prices, in domestic currency. It is the denominator of every “% of GDP” ratio.",
      note_ar="مأخوذ من نفس قاعدة الدين العالمي لضمان أن البسط والمقام من نفس المصدر.",
      note_en="Taken from the same Global Debt Database so the numerator and denominator come from one source."),
 dict(code="WEO_DEBT", ag="IMF.RES", fl="WEO", key="{C}.GGXWDG_NGDP.A",
      ar="إجمالي الدين الحكومي حسب توقعات الصندوق (% من الناتج)", en="General government gross debt, WEO (% of GDP)",
      unit_ar="% من الناتج", unit_en="% of GDP", dec=1,
      dims_ar="إجمالي الدين، الحكومة العامة، نسبة من الناتج، سنوي",
      dims_en="gross debt, general government, percent of GDP, annual",
      def_ar="نفس مفهوم دين الحكومة لكن من قاعدة آفاق الاقتصاد العالمي، وهي القاعدة التي يستخدمها الصندوق في تقاريره الدورية.",
      def_en="The same government debt concept but from the World Economic Outlook database, the one the IMF uses in its regular reports.",
      note_ar="موجود هنا للمقارنة مع قاعدة الدين العالمي: لو الرقمين مختلفين، الاختلاف نفسه معلومة.",
      note_en="Included to compare with the Global Debt Database: where the two differ, the difference is itself information."),
 dict(code="WEO_GDPG", ag="IMF.RES", fl="WEO", key="{C}.NGDP_RPCH.A",
      ar="نمو الناتج المحلي الحقيقي", en="Real GDP growth",
      unit_ar="% في السنة", unit_en="% per year", dec=1,
      dims_ar="الناتج المحلي، أسعار ثابتة، نسبة التغير، سنوي",
      dims_en="GDP, constant prices, percent change, annual",
      def_ar="تغير حجم الإنتاج بعد استبعاد أثر تغير الأسعار. الرقم بيقيس النمو الحقيقي مش نمو القيمة الاسمية.",
      def_en="The change in the volume of output after removing the effect of price changes. It measures real growth, not growth in nominal value.",
      note_ar="يشمل سنوات إسقاط من 2026، وهي معلَّمة في التطبيق ومفصولة عن المقاس.",
      note_en="Includes projection years from 2026, which are marked in the app and kept separate from measured values."),
 dict(code="WEO_GDPPC", ag="IMF.RES", fl="WEO", key="{C}.NGDPDPC.A",
      ar="نصيب الفرد من الناتج (دولار)", en="GDP per capita (US dollars)",
      unit_ar="دولار للفرد", unit_en="USD per person", dec=0,
      dims_ar="الناتج المحلي، أسعار جارية، للفرد، بالدولار، سنوي",
      dims_en="GDP, current prices, per capita, USD, annual",
      def_ar="الناتج المحلي بالدولار مقسوماً على عدد السكان. لأنه بالدولار، بيتأثر بسعر الصرف لا بحجم الإنتاج فقط.",
      def_en="GDP in dollars divided by population. Because it is in dollars, the exchange rate moves it, not only the volume of output.",
      note_ar="انخفاضه بالدولار مع نمو حقيقي موجب وارد، وسببه سعر الصرف؛ التطبيق يوضح ذلك برقم.",
      note_en="A fall in dollar terms alongside positive real growth is possible and is driven by the exchange rate; the app shows this with numbers."),
 dict(code="WEO_GDPPC_XDC", ag="IMF.RES", fl="WEO", key="{C}.NGDPPC.A",
      ar="نصيب الفرد من الناتج (العملة المحلية)", en="GDP per capita (domestic currency)",
      unit_ar="عملة محلية للفرد", unit_en="domestic currency per person", dec=0,
      dims_ar="الناتج المحلي، أسعار جارية، للفرد، بالعملة المحلية، سنوي",
      dims_en="GDP, current prices, per capita, domestic currency, annual",
      def_ar="نفس نصيب الفرد لكن بالعملة المحلية، فبيتحرك مع الإنتاج والأسعار المحلية ومش بيتأثر بحركة الدولار.",
      def_en="The same per-capita figure in domestic currency, so it moves with local output and prices and is not affected by the dollar.",
      note_ar="مقارنته بالنسخة الدولارية هي أسهل طريقة لرؤية أثر تخفيض العملة.",
      note_en="Comparing it with the dollar version is the clearest way to see the effect of currency depreciation."),
 dict(code="WEO_UNEMP", ag="IMF.RES", fl="WEO", key="{C}.LUR.A",
      ar="معدل البطالة", en="Unemployment rate",
      unit_ar="% من قوة العمل", unit_en="% of labour force", dec=1,
      dims_ar="معدل البطالة، سنوي",
      dims_en="unemployment rate, annual",
      def_ar="نسبة العاطلين عن العمل من إجمالي قوة العمل (المشتغلين زائد الباحثين عن عمل). لا تشمل من خرج من قوة العمل.",
      def_en="The share of the unemployed in the total labour force (employed plus those looking for work). It excludes people who left the labour force.",
      note_ar="تعريف البطالة يختلف بين الدول، فالمقارنة بينها تقريبية بطبيعتها.",
      note_en="Unemployment definitions differ between countries, so cross-country comparison is approximate by nature."),
 dict(code="WEO_CA", ag="IMF.RES", fl="WEO", key="{C}.BCA_NGDPD.A",
      ar="الحساب الجاري (% من الناتج)", en="Current account balance (% of GDP)",
      unit_ar="% من الناتج", unit_en="% of GDP", dec=1,
      dims_ar="رصيد الحساب الجاري، نسبة من الناتج بالدولار، سنوي",
      dims_en="current account balance, percent of GDP in USD, annual",
      def_ar="صافي ما تدين به أو تستحقه الدولة من العالم في السنة: سلع وخدمات ودخل وتحويلات. السالب معناه إنها تقترض من الخارج أو تستهلك احتياطياتها.",
      def_en="The net amount a country owes to, or is owed by, the rest of the world in the year: goods, services, income and transfers. A deficit means it borrows abroad or draws on reserves.",
      note_ar="نسخة ثانية من نفس المفهوم (من WEO) بجانب نسخة ميزان المدفوعات بالدولار، والمقارنة بينهما في التحليلات.",
      note_en="A second version of the same concept (from WEO) alongside the dollar BOP version; the analyses compare the two."),
 dict(code="WEO_GDP", ag="IMF.RES", fl="WEO", key="{C}.NGDPD.A",
      ar="الناتج المحلي الإجمالي (دولار)", en="GDP (US dollars)",
      unit_ar="دولار", unit_en="USD", dec=0,
      dims_ar="الناتج المحلي، أسعار جارية، بالدولار، سنوي",
      dims_en="GDP, current prices, USD, annual",
      def_ar="حجم الاقتصاد بالدولار الجاري. يستخدم هنا كمقام لتحويل أرقام ميزان المدفوعات إلى نسبة من الناتج.",
      def_en="The size of the economy in current dollars. Used here as the denominator to turn balance-of-payments amounts into shares of GDP.",
      note_ar="لأنه بالدولار، فهو يتأثر بسعر الصرف؛ التحويلات المبنية عليه مذكورة بوضوح في كل تحليل.",
      note_en="Because it is in dollars it is affected by the exchange rate; ratios built on it say so explicitly in each analysis."),
 dict(code="WEO_INFL", ag="IMF.RES", fl="WEO", key="{C}.PCPIPCH.A",
      ar="التضخم حسب توقعات الصندوق (متوسط أسعار المستهلك)", en="Inflation, WEO (average consumer prices)",
      unit_ar="% في السنة", unit_en="% per year", dec=1,
      dims_ar="أسعار المستهلك، متوسط سنوي، نسبة تغير، سنوي",
      dims_en="consumer prices, annual average, percent change, annual",
      def_ar="نفس مفهوم التضخم لكن محسوباً في قاعدة آفاق الاقتصاد العالمي، ويستخدمه الصندوق في تقاريره.",
      def_en="The same inflation concept computed in the World Economic Outlook database, which the IMF uses in its reports.",
      note_ar="موجود للمقارنة مع تضخم مجموعة CPI؛ الاختلاف بينهما في أي سنة يُذكر ولا يُصلَّح.",
      note_en="Included to compare with the CPI dataset's inflation; any difference between them is reported, not corrected."),
 dict(code="BOP_CAB", ag="IMF.STA", fl="BOP", key="{C}.NETCD_T.CAB.USD.A",
      ar="رصيد الحساب الجاري (دولار)", en="Current account balance (USD)",
      unit_ar="دولار", unit_en="USD", dec=0,
      dims_ar="صافي (دائن ناقص مدين)، الحساب الجاري، بالدولار، سنوي",
      dims_en="net (credit less debit), current account, USD, annual",
      def_ar="صافي معاملات الدولة مع العالم في السلع والخدمات والدخل والتحويلات، بالدولار، حسب دليل ميزان المدفوعات الطبعة السادسة.",
      def_en="The country's net transactions with the world in goods, services, income and transfers, in dollars, under the sixth edition of the Balance of Payments manual.",
      note_ar="هذا هو الرقم الرسمي لميزان المدفوعات، وليس محسوباً من مكوناته هنا.",
      note_en="This is the official balance-of-payments figure, not something computed from its components here."),
 dict(code="BOP_GOODS", ag="IMF.STA", fl="BOP", key="{C}.NETCD_T.G.USD.A",
      ar="ميزان السلع (دولار)", en="Goods balance (USD)",
      unit_ar="دولار", unit_en="USD", dec=0,
      dims_ar="صافي، السلع، بالدولار، سنوي",
      dims_en="net, goods, USD, annual",
      def_ar="قيمة الصادرات السلعية ناقص الواردات السلعية بالدولار. السالب معناه إن الدولة استوردت أكثر مما صدّرت.",
      def_en="The value of goods exports minus goods imports in dollars. A negative number means the country imported more than it exported.",
      note_ar="قد يختلف قليلاً عن ميزان السلع المحسوب من بيانات التجارة (FOB/CIF)؛ الفرق مذكور في التحليلات.",
      note_en="It can differ slightly from the goods balance computed from trade statistics (FOB/CIF); the analyses name that difference."),
 dict(code="BOP_SERV", ag="IMF.STA", fl="BOP", key="{C}.NETCD_T.S.USD.A",
      ar="ميزان الخدمات (دولار)", en="Services balance (USD)",
      unit_ar="دولار", unit_en="USD", dec=0,
      dims_ar="صافي، الخدمات، بالدولار، سنوي",
      dims_en="net, services, USD, annual",
      def_ar="صافي ما تبيعه الدولة من خدمات (سياحة، نقل، قناة، اتصالات، خدمات مهنية) للعالم ناقص ما تشتريه.",
      def_en="The net of services a country sells to the world (tourism, transport, the canal, communications, professional services) minus what it buys.",
      note_ar="في مصر هذه الخدمات هي التي تعوّض جزءاً من عجز السلع.",
      note_en="In Egypt these services offset part of the goods deficit."),
 dict(code="BOP_REMIT", ag="IMF.STA", fl="BOP", key="{C}.NETCD_T.D752_S1W.USD.A",
      ar="التحويلات الشخصية (صافي، دولار)", en="Personal transfers, net (USD)",
      unit_ar="دولار", unit_en="USD", dec=0,
      dims_ar="صافي، التحويلات الشخصية بين الأسر المقيمة وغير المقيمة، بالدولار، سنوي",
      dims_en="net, personal transfers between resident and non-resident households, USD, annual",
      def_ar="الأموال التي يرسلها العاملون بالخارج لأسرهم في الداخل (الحوالات)، ناقص ما يُرسل من الداخل للخارج.",
      def_en="Money sent home by workers abroad (remittances) minus money sent from the country to households elsewhere.",
      note_ar="هذا هو تعريف «التحويلات» في ميزان المدفوعات، وليس كل الدخل الثانوي.",
      note_en="This is the balance-of-payments definition of remittances, not all secondary income."),
 dict(code="BOP_FDI", ag="IMF.STA", fl="BOP", key="{C}.L_NIL_T.D_F.USD.A",
      ar="الاستثمار الأجنبي المباشر: صافي التدفق الداخل (دولار)", en="Foreign direct investment: net inflows (USD)",
      unit_ar="دولار", unit_en="USD", dec=0,
      dims_ar="صافي تكوين الالتزامات، الاستثمار المباشر، بالدولار، سنوي",
      dims_en="net incurrence of liabilities, direct investment, USD, annual",
      def_ar="صافي ما يستثمره غير المقيمين في أصول داخل البلد استثماراً مباشراً (ملكية أو سيطرة)، ناقص سحبهم.",
      def_en="The net amount non-residents invest in assets inside the country as direct investment (ownership or control), minus what they withdraw.",
      note_ar="مأخوذ من جانب الالتزامات، وهو ما يُسمى عادة «تدفقات الاستثمار الأجنبي المباشر الداخلة».",
      note_en="Taken from the liabilities side, which is what is normally called inward FDI flows."),
 dict(code="ITG_X", ag="IMF.STA", fl="ITG", key="{C}.XG.FOB_USD.A",
      ar="صادرات السلع (دولار، FOB)", en="Goods exports (USD, FOB)",
      unit_ar="دولار", unit_en="USD", dec=0,
      dims_ar="صادرات السلع، تسليم على ظهر السفينة (FOB)، بالدولار، سنوي",
      dims_en="goods exports, free on board (FOB), USD, annual",
      def_ar="قيمة السلع التي باعتها الدولة للخارج في السنة، بسعر التسليم على ظهر السفينة في ميناء التصدير.",
      def_en="The value of goods the country sold abroad in the year, at free-on-board prices at the port of export.",
      note_ar="من إحصاءات التجارة الدولية للسلع (ITG)، وهي مصدر مستقل عن ميزان المدفوعات.",
      note_en="From the International Trade in Goods statistics (ITG), a source independent of the balance of payments."),
 dict(code="ITG_M", ag="IMF.STA", fl="ITG", key="{C}.MG.CIF_USD.A",
      ar="واردات السلع (دولار، CIF)", en="Goods imports (USD, CIF)",
      unit_ar="دولار", unit_en="USD", dec=0,
      dims_ar="واردات السلع، تكلفة وتأمين وشحن (CIF)، بالدولار، سنوي",
      dims_en="goods imports, cost-insurance-freight (CIF), USD, annual",
      def_ar="قيمة السلع التي اشترتها الدولة من الخارج، بسعر يشمل التكلفة والتأمين والشحن حتى ميناء الوصول.",
      def_en="The value of goods the country bought from abroad, at prices including cost, insurance and freight to the port of arrival.",
      note_ar="لأن الواردات CIF والصادرات FOB، فإن الفرق بينهما لا يساوي ميزان السلع في ميزان المدفوعات بالضبط.",
      note_en="Because imports are CIF and exports FOB, their difference is not exactly the balance-of-payments goods balance."),
]

def fetch(url, path):
    req = urllib.request.Request(url, headers={"User-Agent": "open-data-imf-app/1.0"})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                data = r.read()
            with open(path, "wb") as f:
                f.write(data)
            return data.decode("utf-8", "replace")
        except Exception as e:
            if attempt == 3:
                raise
            time.sleep(2 + attempt * 3)

def parse_series(xml):
    """-> {country: {year: value}} plus the series attribute strings"""
    out, attrs = {}, {}
    for m in re.finditer(r"<Series ([^>]*)>(.*?)</Series>", xml, re.S):
        a = m.group(1)
        c = re.search(r'COUNTRY="([^"]+)"', a)
        if not c:
            continue
        cty = c.group(1)
        obs = re.findall(r'TIME_PERIOD="([^"]+)"\s+OBS_VALUE="([^"]+)"', m.group(2))
        d = out.setdefault(cty, {})
        for t, v in obs:
            if re.match(r"^\d{4}$", t):
                try:
                    d[int(t)] = float(v)
                except ValueError:
                    pass
        attrs[cty] = a
    return out, attrs

def header_facts(xml):
    f = {}
    for k in ["PUBLICATION_DATE", "UPDATE_DATE", "SUGGESTED_CITATION", "FULL_SOURCE_CITATION", "TOPIC_DATASET", "KEYWORDS_DATASET"]:
        m = re.search(k + r'="([^"]*)"', xml)
        if m:
            f[k] = m.group(1)
    m = re.search(r"<message:Prepared>([^<]+)</message:Prepared>", xml)
    if m:
        f["PREPARED"] = m.group(1)
    return f

def main():
    os.makedirs(RAW, exist_ok=True)
    codes = "+".join(c for c, _, _ in COUNTRIES)
    inds, series, datasets = [], {}, {}
    for spec in SPECS:
        key = spec["key"].replace("{C}", codes)
        url = f"{API}/data/{spec['ag']},{spec['fl']}/{key}"
        path = os.path.join(RAW, spec["code"] + ".xml")
        print("fetching", spec["code"], url)
        xml = fetch(url, path)
        ser, attrs = parse_series(xml)
        if not ser:
            print("  !! no series", spec["code"])
        series[spec["code"]] = ser
        hf = header_facts(xml)
        dsid = f"{spec['ag']}:{spec['fl']}"
        if dsid not in datasets:
            datasets[dsid] = {
                "id": dsid, "agency": spec["ag"], "dataflow": spec["fl"],
                "citation": hf.get("SUGGESTED_CITATION", ""),
                "publication_date": hf.get("PUBLICATION_DATE", ""),
                "update_date": hf.get("UPDATE_DATE", ""),
                "source_citation": hf.get("FULL_SOURCE_CITATION", "")[:600],
                "topic": hf.get("TOPIC_DATASET", ""),
            }
        years_all = sorted({y for c in ser for y in ser[c]})
        inds.append(dict(
            code=spec["code"], ar=spec["ar"], en=spec["en"],
            unit_ar=spec["unit_ar"], unit_en=spec["unit_en"], dec=spec["dec"],
            ds=dsid, api_key=key, url=url,
            dims_ar=spec["dims_ar"], dims_en=spec["dims_en"],
            def_ar=spec["def_ar"], def_en=spec["def_en"],
            note_ar=spec["note_ar"], note_en=spec["note_en"],
            series_attrs={c: attrs.get(c, "") for c in ser},
            y0=years_all[0] if years_all else None, y1=years_all[-1] if years_all else None,
            countries_with_data=[c for c in ser if ser[c]],
            sha256=hashlib.sha256(open(path, "rb").read()).hexdigest()[:16],
        ))
        time.sleep(0.4)

    # --- series breaks: a CPI index that falls by more than 40% in one year is a rebasing,
    #     and the published year-on-year change for that year is an artefact of the new base.
    breaks = []
    ix = series.get("CPI_IX", {})
    for cty, vals in ix.items():
        ys = sorted(vals)
        for i in range(1, len(ys)):
            y0, y1 = ys[i - 1], ys[i]
            if y1 - y0 == 1 and vals[y0] > 0 and vals[y1] / vals[y0] < 0.6:
                breaks.append(dict(code="CPI_INFL", cty=cty, year=y1,
                                   ratio=round(vals[y1] / vals[y0], 4), ix_from=round(vals[y0], 2), ix_to=round(vals[y1], 2)))
    if breaks:
        print("series breaks detected:", breaks)

    meta = {
        "title_ar": "صندوق النقد الدولي: مصر والعالم في أرقام", "title_en": "The IMF and Egypt in numbers",
        "publisher_ar": "صندوق النقد الدولي", "publisher_en": "International Monetary Fund (IMF)",
        "portal": "https://data.imf.org/", "api": API,
        "licence": "IMF Copyright and Usage — Special Terms for Statistical Data (effective 11 October 2024)",
        "licence_url": "https://www.imf.org/en/about/copyright-and-terms",
        "retrieved_utc": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "countries": [{"code": c, "ar": a, "en": e} for c, a, e in COUNTRIES],
        "indicators": inds,
        "datasets": datasets,
        "proj_from": 2026,          # WEO/FM staff projections start here
        "estimate_from": 2025,      # WEO/FM 2025 figures are staff estimates
        "projection_datasets": ["IMF.RES:WEO", "IMF.FAD:FM"],
        "breaks": breaks,
    }
    json.dump({"meta": meta, "series": series}, open(os.path.join(OUT, "snapshot.json"), "w", encoding="utf-8"),
              ensure_ascii=False, separators=(",", ":"))
    vals = sum(len(v) for s in series.values() for v in s.values())
    print(f"wrote snapshot: {len(inds)} indicators, {len(COUNTRIES)} countries, {vals} values")

if __name__ == "__main__":
    main()
