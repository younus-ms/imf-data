# دليل الكود — IMF Data app · Code guide

## 1. شكل المشروع · Layout
```
build_snapshot.py      يجيب البيانات من واجهة صندوق النقد ويبني data/snapshot.json + data/raw/*.xml
build/shell.html       الهيكل: CSS + عناصر الصفحة + <script id="imf-data"> + <script> للمحرك
build/app.js           المحرك: بيانات، لغة، مساعدات، رسوم، شاشات، تصدير، اختبار ذاتي
build/ana/00-helpers.js  مساعدات مشتركة للتحليلات (LM, P, none, …)
build/ana/10-prices.js   القسم 1: الأسعار والنقود وسعر الصرف (1–13)
build/ana/20-fiscal.js   القسم 2: المالية العامة (14–23)
build/ana/30-debt.js     القسم 3: الدين (24–32)
build/ana/40-external.js القسم 4: العلاقة بالخارج (33–45)
build/ana/50-growth.js   القسم 5: النمو ومستوى المعيشة (46–55)
build/ana/60-cross.js    القسم 6: عبر المؤشرات وإلى الأمام (56–65)
build/ana/70-real.js     القسم 7: القيم الحقيقية والقوة الشرائية (66–71)
build/ana/71-fiscal2.js  إضافات المالية العامة (72–77)
build/ana/72-debt2.js    إضافات الدين (78–83)
build/ana/73-external2.js إضافات الخارج (84–90)
build/ana/74-growth2.js  إضافات النمو (91–96)
build/ana/75-cross2.js   إضافات عبر المؤشرات (97–102)
build/ana/76-integrity.js القسم 8: سلامة الأرقام (103–108)
build/build.py         يجمّع shell + app + ana + اللقطة في app/IMF-Data.html
verify.py              تحقق مستقل: الردود الخام + الواجهة الحية + الصفحة في Chrome
data/                  اللقطة، الردود الخام، نتيجة التحقق
shots/                 12 صورة حقيقية
```

## 2. نموذج البيانات · Data model
`data/snapshot.json`:
```json
{
  "meta": {
    "publisher_ar/en": "...", "portal": "...", "api": "...",
    "licence": "IMF Copyright and Usage — Special Terms for Statistical Data …",
    "retrieved_utc": "2026-12-26T…Z",
    "countries":  [{"code":"EGY","ar":"مصر","en":"Egypt"}],
    "indicators": [{"code":"CPI_INFL","ar":"…","en":"…","unit_ar":"…","unit_en":"…","dec":1,
                    "ds":"IMF.STA:CPI","api_key":"EGY+…CPI._T.YOY_PCH_PA_PT.A",
                    "dims_ar/en":"…", "def_ar/en":"…", "note_ar/en":"…", "sha256":"…"}],
    "datasets":   {"IMF.STA:CPI": {"citation":"…","publication_date":"…","update_date":"…"}},
    "proj_from": 2026, "estimate_from": 2025,
    "projection_datasets": ["IMF.RES:WEO","IMF.FAD:FM"],
    "breaks": [{"code":"CPI_INFL","cty":"LBY","year":2025,"ratio":0.3379,"ix_from":301.41,"ix_to":101.84}]
  },
  "series": { "CPI_INFL": { "EGY": {"2011": 10.06} } }
}
```
- **الفراغ مش موجود**: السنة الغائبة مش مفتاح في الكائن، ومفيش صفر ولا قيمة مقدّرة.
- **الإسقاط معلَّم بمصدره**: `projection_datasets` + `proj_from`، فالكود بيفصل المقاس عن الإسقاط بدون قائمة أرقام يدوية.
- **كسور السلاسل** محسوبة آلياً في `build_snapshot.py`: أي هبوط في `CPI_IX` أكبر من 40% في سنة واحدة يعتبر تغيير سنة أساس.

## 3. المحرك · Engine (`build/app.js`)
| الدالة | وظيفتها |
|---|---|
| `t(ar,en)`, `cname`, `iname`, `iunit` | الترجمة والأسماء حسب اللغة الحالية |
| `val(code,cty,y)` | قيمة واحدة، أو `null` لو السنة مش موجودة |
| `latest` / `earliest` / `coverage` / `chg` | آخر/أول قيمة، التغطية والسنين الناقصة، التغير والمعدل المركب |
| `lastMeasured` / `LM` | آخر سنة **مقاسة** (قبل `proj_from`) — تُستخدم في كل تحليل بيوصف الواقع |
| `isProj` / `isEst` / `yearTag` | شارة «إسقاط» / «تقدير» |
| `isBreak` / `latestClean` | استبعاد سنة كسر السلسلة من الترتيب والوسيط |
| `rankAt` / `rankOf` / `peerMedian` | الترتيب بين الدول والوسيط (بيتخطوا الكسور) |
| `fmt0` / `sgn` / `fmtMoney` / `fmtV` | التنسيق (أرقام لاتينية في اللغتين) |
| `svgLine` / `svgBars` / `legend` | رسوم SVG مكتوبة يدوياً، بدون مكتبات |
| `explainHtml` / `ex` / `indEx` | بلوك «شرح مبسط» للشاشات والرسوم والجداول والمؤشرات |
| `figs` / `formula` / `concl` / `cap` / `note` / `tbl` | مكوّنات البطاقات |
| `popOf` / `cagr` / `hhi` / `share` / `olsSlope` / `winAvg` / `mYears` / `lastPairYear` / `bn` | مساعدات مشتركة أُضيفت مع التحليلات 66–108: عدد السكان المستنتج، المعدل المركب، تركّز المربعات، ميل انحدار، متوسط نافذة من السنوات المقاسة فقط، آخر سنة فيها مؤشران، وتنسيق المبالغ |
| `simReserves` / `simPerCapita` / `simPrices` | ثلاث محاكاة إضافية في شاشة المحاكاة (بجانب مسار المؤشر و`debtSim`)، كل واحدة بمعادلة ظاهرة وحساب عكسي |
| `view*` | الشاشات الست |
| `csvRows` / `csvDownload` | تصدير CSV بعلامة BOM |
| `selfTest` | الاختبار الذاتي (`?selftest=1`) |

## 4. إضافة مؤشر جديد · Adding an indicator
1. زوّد عنصر في `SPECS` جوه `build_snapshot.py`: الكود، الوكالة والمجموعة، مفتاح الأبعاد بالحرف، الاسم عربي/إنجليزي، الوحدة، عدد العشريات، التعريف والملاحظة، والفلتر داخل كل بُعد.
2. شغّل `python3 build_snapshot.py` (بيسحب من الواجهة ويكتب اللقطة والردود الخام).
3. شغّل `python3 build/build.py` ثم `python3 verify.py`.

## 5. إضافة تحليل جديد · Adding an analysis
كل تحليل كائن واحد:
```js
ana({ sec: "prices", inds: ["CPI_INFL"],
  t: ["العنوان عربي", "Title in English"],
  s: ["سطر فرعي", "Subtitle"],
  ex: { what: ["…ar", "…en"], ana: ["…ar", "…en"], why: ["…ar", "…en"] },
  run: function () {
    var L = LM("CPI_INFL", "EGY");
    return {
      html: figs([[t("التسمية","Label"), fmt0(L.v,1), "%", P("CPI_INFL", L.y)]]),
      f:  "formula with the actual numbers",
      as: t("الافتراض","Assumption"),
      cn: t("الخلاصة","Conclusion")
    };
  }});
```
قواعد ثابتة في كل تحليل:
- استخدم `LM` مش `latest` لما تتكلم عن الواقع (الإسقاطات مش قياس).
- لو محتاج سنتين من مؤشرين، خُد أحدث سنة موجودة **في الاتنين مع بعض**؛ ماتجمعش رقمين من سنتين مختلفتين في نسبة.
- اكتب المعادلة بالأرقام الفعلية في `f`، والافتراض في `as`، وأي حد للبيانات اذكره.
- مفيش جمع صفوف بتسمّي دولاً متعددة، ومفيش ادعاء سببي.

## 6. البناء والفحص · Build and verify
```bash
python3 build_snapshot.py     # بيانات جديدة (يحتاج إنترنت)
python3 build/build.py        # app/IMF-Data.html
python3 verify.py             # 69 فحصاً + 6 إعادة سحب حي + قراءة الصفحة في Chrome
google-chrome --headless=new --dump-dom "file:///…/IMF-Data.html?selftest=1"
```

## 7. قرارات تصميم مقصودة · Deliberate design decisions
- **ملف واحد**: مفيش fetch، مفيش CDN، مفيش مكتبة. الرسوم SVG مكتوبة في الكود.
- **الأرقام لاتينية في اللغتين**: عشان النسخ لـExcel والنقل بين البرامج.
- **محور المقارنة يبدأ من الصفر**، والقيم السالبة بتترسم على الشمال بهامش مخصص.
- **الفصل بين المقاس والإسقاط** مش تلميح: خط رأسي، نجمة، شارة، ونص.
- **كل رقم قابل لإعادة الحساب** من مفتاح السحب المكتوب في صفحة المصادر.
- **ترتيب الأقسام مش ترتيب الأرقام**: التحليلات الجديدة (72+) اتضافت لأقسام موجودة، فالبطاقة رقمها ثابت لكن مكانها في القسم. أي أداة بتقرا الصفحة لازم تربط بالرقم (`data-n`) مش بترتيب الـDOM — وده كان خطأ في `verify.py` واتصلح.
- **المحاكاة بتوقف عند الصفر**: مسار الاحتياطي بيتحدد بـ`max(0, …)` بدل ما يطلع تغطية سالبة، والرسالة بتقول سنة نفاد الرصيد. ومحاكاة نصيب الفرد بتفرّق بين المضاعفة (معدل موجب) والتنصيف (معدل سالب).
