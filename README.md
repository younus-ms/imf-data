# صندوق النقد الدولي: مصر والعالم في أرقام — The IMF and Egypt in numbers

**أسئلة يجيبها:** هل تحسّن الحساب الجاري؟ وأين تنكسر السلاسل بين الإصدارات؟
**Questions it answers:** Did the current account improve, and where do the series break between vintages?

> **البيانات غير مضمّنة في هذا المستودع** — ترخيص المصدر لا يسمح بإعادة توزيع البيانات. الكود وسكربتات البناء والتحليلات موجودة كاملة، وطريقة تنزيل البيانات من المصدر مشروحة في قسم تحديث البيانات أدناه.
> **The data is not included in this repository** — the source licence does not permit redistribution. The code, build scripts and analyses are complete; how to fetch the data yourself is described in the data-refresh section below.


![لقطة من البرنامج / Screenshot](shots/overview-ar.png)

### تطبيق تحليل ومحاكاة من بيانات صندوق النقد الدولي (SDMX) — ملف HTML واحد يعمل بدون إنترنت
### One HTML file, offline, built from an IMF Data (SDMX) snapshot

---

## بالعربي

### إيه ده؟
تطبيق واحد، ملف HTML واحد، بيفتح بالدبل كليك من غير إنترنت ومن غير تثبيت. جواه لقطة بيانات من **صندوق النقد الدولي** عبر واجهته البرمجية SDMX 2.1: **27 مؤشراً** في الأسعار والنقود وسعر الصرف، والمالية العامة، والدين، وميزان المدفوعات والتجارة، والنمو — لمصر و**7 دول مقارنة** (السعودية، المغرب، الأردن، تركيا، جنوب أفريقيا، ليبيا، السودان)، من 1950 لآخر سنة منشورة (2025 في معظم المؤشرات).

**الملف:** `IMF-Data.html` (حوالي 880 كيلوبايت، البيانات مخزّنة جواه).

### الشاشات
| الشاشة | فيها إيه |
|---|---|
| نظرة عامة | آخر رقم لمصر في 8 مؤشرات رئيسية، 5 جمل محسوبة من الأرقام، رسم التضخم مقابل وسيط الجيران، رسم الدين مقابل الوسيط، وجدول تغطية البيانات |
| السلاسل الزمنية | مؤشر تختاره، دول تختارها، سنة بسنة، رسم + جدول + قائمة السنوات الناقصة + تنبيه كسور السلسلة |
| مقارنة الدول | نفس المؤشر في 8 دول بآخر سنة مقاسة لكل دولة، أعمدة + جدول بالفرق عن الأعلى والأقل |
| محاكاة | **خمس محاكاة**: مسار أي مؤشر (آخر رقم مقاس + معدل تختاره)، مسار الدين (العجز مقابل نمو الناتج الاسمي)، الاحتياطي وتغطية الواردات، نصيب الفرد، والأسعار. كل واحدة بمعادلة ظاهرة، بفصل المقاس عن الحساب، وبحساب عكسي للهدف |
| التحليلات | **108 تحليلاً مرقّماً** في 8 أقسام، كل واحد بأرقامه ومعادلته وافتراضه وخلاصته |
| المصادر والمنهج | المصدر، الترخيص بالحرف، إصدار كل مجموعة وتاريخها، مفتاح سحب كل مؤشر، كسور السلاسل، الحدود، وتنزيل كل البيانات CSV |

### اللي موجود في التطبيق
- **ملف واحد يفتح بالدبل كليك ويعمل أوفلاين** — البيانات كلها مخزّنة جوه الملف، مفيش أي طلب شبكة وقت التشغيل.
- **عربي وإنجليزي** بزر تبديل، **مع لغة افتراضية قابلة للتحديد** بتتحفظ في المتصفح، واتجاه RTL كامل.
- **شرح مبسط** (مطوي، يفتح بكليك) على **كل شاشة وكل رسم وكل جدول وكل مؤشر وكل تحليل**: بيقيس إيه، مثال من الحياة، من أين تأتي الأرقام، وليه يهم.
- **كل رقم بيسمّي مؤشره وسنته**، وتحته كود المؤشر والمجموعة.
- **السنوات الناقصة فراغ مش صفر**: الخط بيقف عند السنة الناقصة ويكمل بعدها، والجدول بيقول أي سنين ناقصة بالاسم.
- **الفصل بين المقاس والإسقاط**: مجموعتا WEO وFM فيهما إسقاطات من 2026. الرسم بيفصلها بخط رأسي متقطع، والجدول بنجمة، والبطاقة بكلمة «إسقاط»، وكل تحليل بيقول لو رقمه إسقاط. وقيم 2025 معلَّمة «تقدير».
- **كسور السلاسل معلنة**: مؤشر أسعار ليبيا اتغيرت سنة أساسه في 2025 (301.4 → 101.8)، فنسبة التغير المنشورة (−66.2%) مش تضخماً حقيقياً. التطبيق بيعرضها كما هي في الجدول، وبيستبعدها من الترتيب والوسيط، وبيشرح السبب بالأرقام.
- **تصدير CSV** من كل شاشة، وكل البيانات من صفحة المصادر.
- **مفيش ادعاء سببي** من تحرك رقمين مع بعض: التحليلات بتوصف وبتفرّق صريح بين الارتباط والسبب.
- **مفيش جمع لصفوف بتسمّي دولاً متعددة كأنها دولة واحدة**: أي «وسيط» أو «مجموع» محسوب من قيم الدول ومكتوب إنه محسوب.

### التحليلات (108) في 8 أقسام
1. **الأسعار والنقود وسعر الصرف (1–13):** مسار التضخم، القمة والقاع، كام سنة فوق 10% و20%، آخر خمس سنين مقابل اللي قبلهم، انخفاض الجنيه، هل الفقدان سبق الأسعار، أكبر قفزة سعر صرف، تغطية الاحتياطي للواردات، مسار الاحتياطي، نمو النقد مقابل التضخم، عرض النقد من الناتج، ترتيب التضخم، CPI مقابل WEO.
2. **المالية العامة (14–23، 72–77):** الإيرادات، المصروفات، العجز ومتوسطه، سنوات العجز فوق 5%، **فاتورة الفوائد = الفرق بين الرصيد الكلي والأولي**، فحص اتساق (إيرادات − مصروفات = العجز المنشور)، ترتيب العجز، أكبر تحسن في 3 سنين، سنوات الفائض الأولي، الإنفاق مقابل الإيرادات في 10 سنين. **وأُضيف:** الإيرادات في نافذتين متساويتين، الإنفاق مقابل وسيط الثمانية، سنوات فائض أولي مع عجز كلي، العجز والنمو، صدمة 2020 بين الثمانية، الفايدة مقابل النمو الاسمي.
3. **الدين (24–32، 78–83):** القمة وآخر رقم، مسار عشر سنين، الترتيب، **GDD مقابل WEO لنفس السنة**، دين القطاع الخاص، العام + الخاص، **معادلة حركة الدين (العجز مقابل النمو) والباقي**، سنين نزل فيها الدين مع وجود عجز، علاقة الدين بالعجز بين الثمانية. **وأُضيف:** الدين بالدولار، تفكيك تغير النسبة إلى عجز ونمو وباقٍ، الدين للفرد، سنوات فوق 80% و90%، GDD مقابل WEO في تركيا، إجمالي الدين مقابل الوسيط.
4. **العلاقة بالخارج (33–45، 84–90):** الحساب الجاري (أحسن/أسوأ سنة، ونسبته من الناتج)، ميزان السلع، تغطية الخدمات لعجز السلع، التحويلات الشخصية وحجمها وتغطيتها، الاستثمار المباشر، التمويل المستقر مقابل العجز، الصادرات مقابل الواردات، الانفتاح التجاري، سنين العجز الكبير، BOP مقابل WEO، **ميزان السلع: ميزان المدفوعات مقابل بيانات التجارة (CIF/FOB)**. **وأُضيف:** تركّز مصادر النقد الأجنبي، تفكيك تحسّن الحساب الجاري 2021→2025، تغطية الصادرات في نافذتين، تقلب التحويلات مقابل الاستثمار الأجنبي، تغطية الاستثمار للعجز، عجز السلع للفرد، الخدمات من الناتج.
5. **النمو ومستوى المعيشة (46–55، 91–96):** متوسط كل عقد، تقلب النمو مقابل الجيران، سنوات الانكماش، نصيب الفرد بالدولار (القمة والآن)، **نفس الفرد بعملتين (دولار مقابل جنيه)**، الترتيب، البطالة، البطالة والنمو، نصيب الفرد مقابل الوسيط، ترتيب النمو. **وأُضيف:** الناتج الحقيقي المتراكم، نمو السكان المستنتج، سنوات النمو السلبي، معامل أوكن، البطالة فوق 10%، مضاعفة نصيب الفرد.
6. **عبر المؤشرات وإلى الأمام (56–65، 97–102):** بطاقة الموقع في 10 مؤشرات، ارتباط التضخم بسعر الصرف، الاحتياطي والحساب الجاري، فين البيانات ناقصة، آخر سنة مقاسة لكل مؤشر، **مسار الدين لو استمر العجز**، مسار الاحتياطي، إسقاطات الصندوق 2026–2031 مفصولة، مين اتحسن ومين اتأخر، واللي البيانات مش بتقوله. **وأُضيف:** الاقتصاد بيتقيّم بطريقتين، نفس الفرد بعملتين، نصيب مصر من المجموعة، نسبة الإسقاط في كل مؤشر، تغطية البيانات لكل دولة، كسر السلسلة الليبي بالأرقام.
7. **القيم الحقيقية والقوة الشرائية (66–71):** سعر الصرف الحقيقي مقابل سبع عملات، مضاعفة الأسعار وسنينها، تقلب التضخم في نافذتين، أطول سلسلة صعود، أثر سعر الصرف على التضخم بسنة تأخير، أضعف تغطية احتياطي وأقواها.
8. **سلامة الأرقام (103–108):** التحويلات مقابل الصادرات، الاحتياطي مقابل قيمة النقد الواسع بالدولار، سنوات تغطية العجز، أي مؤشر يغطي كل الدول، صدمة 2020 نمواً وعجزاً، وأوسع فجوة بين مصر ووسيط الثمانية.

### البيانات والمنهج
- **المصدر:** صندوق النقد الدولي — بوابة `data.imf.org` وواجهة SDMX 2.1 على `api.imf.org/external/sdmx/2.1`.
- **المجموعات المستخدمة:** CPI، ER، IL، MFS_MA، BOP، ITG (IMF.STA) · FM، GDD (IMF.FAD) · WEO (IMF.RES).
- **الترخيص كما ينص الصندوق:** «IMF Copyright and Usage — Special Terms for Statistical Data» (سارية من 11 أكتوبر 2024). النص الكامل مقتبس جوه التطبيق في صفحة المصادر. الخلاصة: نسبة العمل للصندوق مطلوبة، وأي تحويل للبيانات لازم يُذكر صراحةً، والاستخدام التجاري يحتاج إذناً من copyright@imf.org. **مفيش رخصة Creative Commons هنا.**
- **تاريخ سحب اللقطة:** 2026-12-26، مكتوب في صفحة المصادر جوه البرنامج.
- **كل مؤشر مسحوب بمفتاح أبعاد صريح** مكتوب بالحرف في صفحة المصادر، ومحفوظ مع بصمة SHA-256 لملف الرد في `data/raw/`.
- **الفراغات:** أي سنة مش منشورة بتفضل فراغ، ومفيش أي ملء أو استيفاء.
- **ملاحظة عن IFS:** صندوق النقد مابقاش ينشر IFS كمجموعة واحدة في الواجهة الجديدة؛ مكوناته منشورة كمجموعات منفصلة (CPI، ER، IL، MFS، ITG…)، وده اللي التطبيق بيسحبه ويسميه.

### التحقق
- **69 رقماً** اتراجعوا بسكربت مستقل (`verify.py`) بيعيد تحليل الردود الخام ببارسر خاص بيه، ويعيد حساب كل رقم من الصفر، وبعدين **يقرا الصفحة في متصفح حقيقي (Chrome) بالعربي والإنجليزي** ويتأكد إن الرقم المطبوع على الشاشة هو نفس الرقم المحسوب: **69/69 مطابق في اللغتين** (منها 25 رقماً في التحليلات الجديدة).
- **6 مؤشرات** اتعاد سحبها من الواجهة الحية وقت التحقق ومقارنتها بالمخزّن: **6/6 مطابق**.
- **اختبار ذاتي** (`?selftest=1`) بيدوس كل شاشة وكل زر وكل خانة وكل تحليل في اللغتين (730 خطوة): **0 أخطاء JavaScript**، 108 تحليلات (كلها بمعادلة وخلاصة وشرح)، 110 بلوك شرح، 40 رسماً، 43 جدولاً، 410 بطاقة رقم.
- **مراجعة بصرية** لـ12 صورة حقيقية (6 شاشات × عربي/إنجليزي)، واتصلح بعدها: وحدة «مليار» مكرّرة في البطاقات، إشارة سالبة بتختفي في المعادلة (كانت −0.141 تظهر 0.141)، عمود سالب في المقارنة كان بيتغطى على اسم الدولة، وليبيا كانت بتظهر بتضخم −66.2% بسبب تغيير سنة الأساس (اتصلح باستبعاد سنة الكسر من الترتيب والوسيط مع إعلانها).

### الملفات
```
IMF-Data.html              التطبيق (افتحه بالدبل كليك)
shots/                     12 صورة حقيقية من التطبيق (6 شاشات × عربي/إنجليزي)
build/shell.html           الهيكل والتنسيق
build/app.js               المحرك (بيانات، لغة، رسوم، شاشات، CSV، اختبار ذاتي)
build/ana/*.js             التحليلات (14 ملفاً: مساعدات + ملف لكل قسم + ملفات الإضافات 70–76)
build/build.py             تجميع الملف الواحد
build_snapshot.py          سحب البيانات من الواجهة البرمجية وبناء اللقطة
data/snapshot.json         اللقطة المخزّنة (نفسها المدمجة في الملف)
data/raw/*.xml             الردود الخام لكل مؤشر (27 ملفاً)
data/verification.json     نتيجة التحقق المستقل
verify.py                  سكربت التحقق (خام + API حي + المتصفح)
LOG.md                     سجل المشروع
CODE-GUIDE.md              دليل الكود
```

### ملاحظات تشغيل
- يفتح في Chrome أو Edge أو Firefox حديث. مفيش أي تثبيت.
- الأرقام كلها إنجليزية (1234.5) في الاتين عربي وإنجليزي عشان النقل لـExcel مايتلغبطش.
- زر «تنزيل CSV» بينزّل ملف بترميز UTF-8 بعلامة BOM عشان يفتح عربي صح في Excel.

---

## English

### What this is
One HTML file that opens with a double click, works fully offline, and holds a snapshot of **IMF Data** pulled through the IMF's SDMX 2.1 API: **27 indicators** across prices and money, the exchange rate, public finances, debt, the balance of payments and trade, and growth — for Egypt and **seven comparison countries** (Saudi Arabia, Morocco, Jordan, Türkiye, South Africa, Libya, Sudan), from 1950 to the latest published year (2025 for most indicators).

**File:** `IMF-Data.html` (~880 KB, data embedded).

### Screens
| Screen | What it holds |
|---|---|
| Overview | Egypt's latest value on 8 headline indicators, five sentences computed from those numbers, inflation against the peer median, debt against the median, and a data-coverage table |
| Series | Pick an indicator and countries, every year with its number, chart + table + the named missing years + any series break |
| Country comparison | The same indicator for eight countries at each country's last measured year, bars plus a gap table |
| Simulation | **Five simulations**: any indicator (last measured value + a rate you choose), the debt path (deficit against nominal growth), reserves and import cover, output per person, and prices. Each shows its formula, separates measurement from arithmetic, and runs the target calculation backwards |
| Analyses | **108 numbered analyses** in eight sections, each with its figures, formula, assumption and conclusion |
| Sources & method | Source, the licence quoted word for word, each dataset's vintage and dates, every indicator's request key, series breaks, the limits, and a full CSV export |

### What is in the app
- **One file, double-click, offline** — the data are stored inside the file; no network request at run time.
- **Arabic and English** with a switch, **plus a configurable default language** remembered by the browser, full RTL.
- **A collapsed “Plain explanation” block** on every screen, chart, table, indicator and analysis: what it measures, an everyday analogy, where the numbers come from, why it matters. English written in full.
- **Every figure names its indicator and year**, with the indicator code and dataset under it.
- **Missing years stay gaps**: the line stops and resumes, and the table names the missing years.
- **Measured and projected are separated**: the WEO and FM datasets carry projections from 2026. Charts mark the boundary with a vertical dashed line, tables with an asterisk, cards with the word “projection”, and every analysis states when a figure is a projection. 2025 values are labelled “estimate”.
- **Series breaks are declared**: Libya's CPI index was rebased in 2025 (301.4 → 101.8), so its published change (−66.2%) is not real inflation. The app shows it as published, excludes it from ranks and medians, and explains why with the numbers.
- **CSV export** from every screen, and the whole snapshot from the sources screen.
- **No causal claims** from co-movement: the analyses describe and separate correlation from cause explicitly.
- **No summing of rows that name several countries**: any “median” or “total” is computed from the countries' own values and labelled as computed.

### Analyses (108) in eight sections
1. **Prices, money and the exchange rate (1–13):** the inflation path, peak and trough, years above 10% and 20%, last five years against the five before, the pound's fall, whether the fall led prices, the biggest exchange-rate jump, import cover of reserves, the reserves path, money growth against inflation, broad money as a share of GDP, inflation rank, CPI against WEO.
2. **Public finances (14–23, 72–77):** revenue, spending, the deficit and its five-year average, years above 5% of GDP, **the interest bill as the gap between the overall and primary balances**, a consistency check (revenue − spending = published balance), the deficit rank, the largest three-year improvement, years of primary surplus, spending against revenue over ten years. **Added:** revenue in two equal windows, spending against the peer median, years of primary surplus with an overall deficit, the deficit and growth, the 2020 shock across the eight, and interest against nominal growth.
3. **Debt (24–32, 78–83):** peak and latest, the ten-year path, the rank, **GDD against WEO for the same year**, private sector debt, public plus private, **the debt-movement identity (deficit against growth) and its residual**, years debt fell despite a deficit, debt against deficit across the eight. **Added:** the debt in dollars, the ratio change split into deficit, growth and a remainder, debt per person, years above 80% and 90%, GDD against WEO for Turkey, and total debt against the median.
4. **The outside world (33–45, 84–90):** the current account (best/worst year, share of GDP), the goods balance, services covering the goods deficit, remittances (size and cover), direct investment, stable financing against the gap, exports against imports, trade openness, years of large deficits, BOP against WEO, **goods balance: balance of payments against trade statistics (CIF/FOB)**. **Added:** concentration of foreign-exchange sources, the 2021→2025 current-account decomposition, export cover in two windows, remittances against investment volatility, investment cover of the deficit, the goods deficit per person, and services as a share of GDP.
5. **Growth and living standards (46–55, 91–96):** decade averages, growth volatility against peers, contraction years, dollar GDP per capita (peak and now), **the same person in two currencies**, the rank, unemployment, unemployment and growth, per capita against the peer median, the growth rank. **Added:** cumulative real output, implied population growth, negative-growth years, Okun's coefficient, unemployment above 10%, and the per-capita doubling year.
6. **Across indicators and forward (56–65, 97–102):** a ten-indicator scorecard, inflation against the exchange rate, reserves and the current account, where the data are missing, the last measured year per indicator, **the debt path if the deficit continues**, the reserves path, the IMF's own 2026–2031 projections kept separate, what improved and what slipped, and what the data do not say. **Added:** the economy valued two ways, the same person in two currencies, Egypt's share of the group, how much of each indicator is projection, coverage by country, and Libya's series break in numbers.
7. **Real values and purchasing power (66–71):** the real exchange rate against seven currencies, how many times prices multiplied and when they doubled, inflation volatility in two windows, the longest rising run, the exchange rate's effect a year later, and the weakest and strongest reserve cover.
8. **Integrity of the numbers (103–108):** remittances against exports, reserves against the dollar value of broad money, how many years of deficit the reserves fund, which indicator covers every country, the 2020 shock in growth and deficits, and Egypt's widest gap to the peer median.

### Data and method
- **Source:** the IMF — portal `data.imf.org`, SDMX 2.1 API at `api.imf.org/external/sdmx/2.1`.
- **Datasets used:** CPI, ER, IL, MFS_MA, BOP, ITG (IMF.STA) · FM, GDD (IMF.FAD) · WEO (IMF.RES).
- **Licence as the IMF states it:** “IMF Copyright and Usage — Special Terms for Statistical Data” (effective 11 October 2024). The full wording is quoted inside the app on the sources screen. In practice: attribution to the IMF is required, any transformation must be stated explicitly, and commercial reuse needs permission from copyright@imf.org. **No Creative Commons licence applies.**
- **Snapshot date:** 2026-12-26, shown on the sources screen inside the app and stored in the file.
- **Every indicator is fetched with an explicit dimension key**, printed literally on the sources screen and stored with a SHA-256 fingerprint of the response in `data/raw/`.
- **Gaps:** a year the IMF did not publish stays a gap; nothing is filled or imputed.
- **A note on IFS:** the IMF no longer publishes IFS as a single dataflow in the current API; its components are separate dataflows (CPI, ER, IL, MFS, ITG and others), which is what the app pulls and names.

### Verification
- **69 figures** were checked by an independent script (`verify.py`) that re-parses the raw responses with its own parser, recomputes every figure from scratch, then **reads the rendered page in a real Chrome browser in both languages** and confirms the number printed on screen equals the number computed: **69/69 match in both languages** (25 of them in the new analyses).
- **6 indicators** were re-fetched live from the API during verification and compared with the stored values: **6/6 match**.
- **A built-in self-test** (`?selftest=1`) clicks every screen, every control, every input and every analysis in both languages (730 steps): **0 JavaScript errors**, 108 analyses (each with a formula, a conclusion and an explanation), 110 explanation blocks, 40 charts, 43 tables, 410 figure cards.
- **A visual review** of 12 real screenshots (6 screens × AR/EN) fixed: a duplicated “bn” unit on money cards, a lost minus sign in a formula (−0.141 printed as 0.141), a negative bar overlapping its country label, and Libya showing −66.2% inflation caused by a rebasing (fixed by excluding the break year from ranks and medians while still showing and explaining it).

### Files
```
IMF-Data.html              the app (double-click it)
shots/                     12 real screenshots (6 screens × Arabic/English)
build/shell.html           shell and styling
build/app.js               engine (data, language, charts, screens, CSV, self-test)
build/ana/*.js             the analyses (14 files: shared helpers, one per section, and the 70–76 additions)
build/build.py             assembles the single file
build_snapshot.py          pulls the data from the API and builds the snapshot
data/snapshot.json         the stored snapshot (the same JSON embedded in the file)
data/raw/*.xml             the raw response for each indicator (27 files)
data/verification.json     the independent verification result
verify.py                  the verification script (raw + live API + browser)
LOG.md                     project log
CODE-GUIDE.md              code guide
```

### Running notes
- Opens in a modern Chrome, Edge or Firefox. No installation.
- All numbers are Latin digits (1234.5) in both languages so they transfer to Excel without corruption.
- The “Download CSV” button writes a UTF-8 file with a BOM so Arabic opens correctly in Excel.

## لينكس / Linux

```bash
bash run.sh
```

البيانات غير مضمّنة هنا، فالسكربت يتأكد من بايثون ويترجم سكربتات البناء ويطبع أمر البناء `python3 build/build.py` بعد تنزيل البيانات من المصدر.

```bash
bash run.sh
```

The data is not included, so the script checks python3, compiles the build scripts and prints the build command `python3 build/build.py` to run after fetching the data from the source.
