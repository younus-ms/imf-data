#!/usr/bin/env python3
"""Independent verification for the IMF Data app.

Nothing here imports or reuses the app's JavaScript. The script:
  1. re-parses the raw SDMX responses stored in data/raw/ with its own parser,
  2. recomputes every checked figure (published values and derived ratios) from scratch,
  3. re-fetches a sample of 6 indicators from the live API to confirm the stored
     responses still match the source,
  4. renders the app in headless Chrome in both languages, pulls each analysis
     card's text out of the DOM, and checks that the number the page prints
     matches the number computed here.

Run:  python3 verify.py [--no-live]
"""
import json, re, subprocess, sys, os, urllib.request, html as H, datetime

ROOT = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(ROOT, "data", "raw")
APP = os.path.join(ROOT, "app", "IMF-Data.html")
OUT = os.path.join(ROOT, "data", "verification.json")
API = "https://api.imf.org/external/sdmx/2.1"
CTYS = ["EGY", "SAU", "MAR", "JOR", "TUR", "ZAF", "LBY", "SDN"]
CODES = ["CPI_INFL", "CPI_IX", "FX", "RES", "BM", "FM_REV", "FM_EXP", "FM_BAL", "FM_PBAL", "GDD_GG", "GDD_PRIV",
         "GDP_XDC", "WEO_DEBT", "WEO_GDPG", "WEO_GDPPC", "WEO_GDPPC_XDC", "WEO_UNEMP", "WEO_CA", "WEO_GDP",
         "WEO_INFL", "BOP_CAB", "BOP_GOODS", "BOP_SERV", "BOP_REMIT", "BOP_FDI", "ITG_X", "ITG_M"]
PROJ_FROM = 2026
MEAS = PROJ_FROM - 1

def parse(path):
    txt = open(path, encoding="utf-8", errors="replace").read()
    out = {}
    for block in txt.split("<Series ")[1:]:
        head, _, rest = block.partition(">")
        m = re.search(r'COUNTRY="([^"]+)"', head)
        if not m:
            continue
        cty = m.group(1)
        for obs in re.finditer(r'TIME_PERIOD="(\d{4})"\s+OBS_VALUE="([-0-9.Ee+]+)"', rest):
            out[(cty, int(obs.group(1)))] = float(obs.group(2))
    return out

def load():
    return {f[:-4]: parse(os.path.join(RAW, f)) for f in sorted(os.listdir(RAW)) if f.endswith(".xml")}

def get(D, code, cty, year):
    return D.get(code, {}).get((cty, year))

def series(D, code, cty):
    return {y: v for (c, y), v in D.get(code, {}).items() if c == cty}

def latest(D, code, cty, ymax=9999):
    s = {y: v for y, v in series(D, code, cty).items() if y <= ymax}
    if not s:
        return None, None
    y = max(s)
    return y, s[y]

def earliest(D, code, cty, ymin=0):
    s = {y: v for y, v in series(D, code, cty).items() if y >= ymin}
    if not s:
        return None, None
    y = min(s)
    return y, s[y]

def build_checks(D):
    C = []
    def add(title, label, val, dec=1, scale=1):
        if val is not None:
            C.append(dict(title=title, label=label, value=val, dec=dec, scale=scale))

    y0, v0 = earliest(D, "CPI_INFL", "EGY"); y1, v1 = latest(D, "CPI_INFL", "EGY")
    add("Inflation in Egypt: from where to where", "CPI_INFL EGY first year value", v0, 1)
    add("Inflation in Egypt: from where to where", "CPI_INFL EGY last year value", v1, 1)
    s = series(D, "CPI_INFL", "EGY")
    add("The highest and lowest inflation years", "CPI_INFL EGY peak", max(s.values()), 1)
    add("How many years above 10%", "years with CPI_INFL above 20", len([v for v in s.values() if v > 20]), 0)
    fy0, fv0 = earliest(D, "FX", "EGY", 1990); fy1, fv1 = latest(D, "FX", "EGY")
    add("The pound against the dollar", "FX EGY last year value", fv1, 2)
    add("The pound against the dollar", "FX EGY total change pct", (fv1 / fv0 - 1) * 100, 0)
    fx = series(D, "FX", "EGY"); cpi = series(D, "CPI_INFL", "EGY")
    ys = sorted(y for y in fx if y in cpi and y >= 2011)
    cum = 1.0
    for i in range(1, len(ys)):
        cum *= (1 + fx[ys[i]] / fx[ys[i - 1]] - 1) / (1 + cpi[ys[i]] / 100)
    add("Did the pound fall before prices", "cumulative real change pct", (cum - 1) * 100, 0)
    ry, rv = latest(D, "RES", "EGY"); my, mv = latest(D, "ITG_M", "EGY")
    add("How many months of imports", "months of import cover", rv / (mv / 12), 1)
    rs = {y: v for y, v in series(D, "RES", "EGY").items() if y >= 2010}
    add("The reserves path: peak and trough", "reserves peak since 2010 in bn", max(rs.values()) / 1e9, 2)
    bm = series(D, "BM", "EGY"); gaps = []
    for y in sorted(bm):
        if y - 1 in bm and y in cpi:
            gaps.append((bm[y] / bm[y - 1] - 1) * 100 - cpi[y])
    add("Is broad money growing faster", "average money-growth gap", sum(gaps) / len(gaps), 1)
    bms = series(D, "BM", "EGY"); gdps = series(D, "GDP_XDC", "EGY")
    common_y = sorted(y for y in bms if y in gdps)
    yb = common_y[-1]
    add("Broad money as a share of GDP", "broad money pct of GDP", bms[yb] / gdps[yb] * 100, 1)
    def rebased(cty, year):
        ix = series(D, "CPI_IX", cty)
        return (year - 1) in ix and year in ix and ix[year] / ix[year - 1] < 0.6
    rk = []
    for c in CTYS:
        y, v = latest(D, "CPI_INFL", c, MEAS)
        while y is not None and rebased(c, y):
            y, v = latest(D, "CPI_INFL", c, y - 1)
        if v is not None:
            rk.append((c, v))
    rk.sort(key=lambda x: -x[1])
    add("inflation rank among the eight", "Egypt inflation rank", [c for c, _ in rk].index("EGY") + 1, 0)
    cy, cv = latest(D, "CPI_INFL", "EGY", MEAS); wy, wv = latest(D, "WEO_INFL", "EGY", MEAS)
    add("CPI inflation against the IMF", "CPI minus WEO inflation", cv - wv, 1)
    dy, dv = latest(D, "FM_BAL", "EGY", MEAS)
    add("The deficit: latest figure and five-year average", "FM_BAL EGY last measured", dv, 1)
    py, pv = latest(D, "FM_PBAL", "EGY", MEAS)
    add("The interest bill: overall against primary", "interest bill pp of GDP", pv - dv, 1)
    rev = series(D, "FM_REV", "EGY"); exp = series(D, "FM_EXP", "EGY"); bal = series(D, "FM_BAL", "EGY")
    maxgap = 0.0
    for y in bal:
        if y < PROJ_FROM and y in rev and y in exp:
            maxgap = max(maxgap, abs((rev[y] - exp[y]) - bal[y]))
    add("Revenue minus spending = the published deficit", "max revenue-spending-balance gap", maxgap, 2)
    rk = []
    for c in CTYS:
        y, v = latest(D, "FM_BAL", c, MEAS)
        if v is not None:
            rk.append((c, v))
    rk.sort(key=lambda x: x[1])
    add("deficit rank among the eight", "Egypt deficit rank", [c for c, _ in rk].index("EGY") + 1, 0)
    wd = {y: v for y, v in series(D, "WEO_DEBT", "EGY").items() if y < PROJ_FROM}
    add("Government debt: the peak and the latest figure", "WEO_DEBT EGY peak", max(wd.values()), 1)
    ly = max(wd); lv = wd[ly]
    l10 = max(y for y in wd if y <= ly - 10)
    add("The debt path over the last ten years", "debt change over 10 years", lv - wd[l10], 1)
    gdd = series(D, "GDD_GG", "EGY")
    common = [y for y in gdd if y in series(D, "WEO_DEBT", "EGY")]
    yy = max(common)
    add("Two databases, one debt", "WEO minus GDD debt pp", series(D, "WEO_DEBT", "EGY")[yy] - gdd[yy], 1)
    pdy, pdv = latest(D, "GDD_PRIV", "EGY")
    add("Private sector debt: latest and change", "private sector debt pct of GDP", pdv, 1)
    add("Total debt on the economy", "public plus private debt pct of GDP", series(D, "WEO_DEBT", "EGY")[pdy] + pdv, 1)
    ca = series(D, "BOP_CAB", "EGY")
    add("The current account: best and worst year", "current account best year in bn", max(ca.values()) / 1e9, 2)
    cy, cv = latest(D, "BOP_CAB", "EGY"); gy, gv = cy, get(D, "WEO_GDP", "EGY", cy)
    add("The current account as a share of GDP", "current account pct of GDP", cv / gv * 100, 1)
    sy, sv = latest(D, "BOP_SERV", "EGY"); gsy, gsv = latest(D, "BOP_GOODS", "EGY")
    add("How much of the goods deficit do services cover", "services cover of goods deficit pct", sv / abs(gsv) * 100, 0)
    ry2, rv2 = latest(D, "BOP_REMIT", "EGY"); gv = get(D, "WEO_GDP", "EGY", ry2)
    add("Personal transfers: size and weight", "remittances pct of GDP", rv2 / gv * 100, 1)
    add("How much of the goods deficit do remittances cover", "remittances cover of goods deficit pct", rv2 / abs(gsv) * 100, 0)
    fy, fv = latest(D, "BOP_FDI", "EGY"); gv = get(D, "WEO_GDP", "EGY", fy)
    add("Foreign direct investment: size and role", "FDI pct of GDP", fv / gv * 100, 1)
    xy, xv = latest(D, "ITG_X", "EGY"); my2, mv2 = latest(D, "ITG_M", "EGY"); gv = get(D, "WEO_GDP", "EGY", my2)
    add("Exports against imports: ten years", "export cover of imports pct", xv / mv2 * 100, 0)
    add("Trade openness: trade as a share of GDP", "trade openness pct of GDP", (xv + mv2) / gv * 100, 1)
    gg = {y: v for y, v in series(D, "WEO_GDPG", "EGY").items() if 2010 <= y <= 2019}
    add("Growth by decade", "average growth 2010-2019", sum(gg.values()) / len(gg), 1)
    allg = {y: v for y, v in series(D, "WEO_GDPG", "EGY").items() if y < PROJ_FROM}
    add("Years of contraction", "average growth over measured years", sum(allg.values()) / len(allg), 1)
    pc = {y: v for y, v in series(D, "WEO_GDPPC", "EGY").items() if y < PROJ_FROM}
    add("GDP per capita in dollars: the peak and now", "GDP per capita peak USD", max(pc.values()), 0)
    xl = series(D, "WEO_GDPPC_XDC", "EGY")
    ly2 = max(pc); l02 = max(y for y in pc if y <= ly2 - 10)
    add("The same person in two currencies", "per-capita change in USD pct", (pc[ly2] / pc[l02] - 1) * 100, 0)
    add("The same person in two currencies", "per-capita change in local currency pct", (xl[ly2] / xl[l02] - 1) * 100, 0)
    uy0, uv0 = earliest(D, "WEO_UNEMP", "EGY", 1990); uy1, uv1 = latest(D, "WEO_UNEMP", "EGY", MEAS)
    add("Unemployment: from where to where", "unemployment change pp", uv1 - uv0, 1)
    gdp = series(D, "GDP_XDC", "EGY")
    gy1 = max(y for y in gdp if y <= ly)
    gy0 = min(y for y in gdp if y >= max(1990, ly - 10))
    g10 = (gdp[gy1] / gdp[gy0]) ** (1 / (gy1 - gy0)) - 1
    d = lv
    for _ in range(5):
        d = d + abs(dv) - (g10 / (1 + g10)) * d
    add("The debt path if the current deficit continues", "debt path after 5 years", d, 1)
    add("The reserves path if the current account stays put", "reserves after 5 years in bn", (rv + 5 * cv) / 1e9, 1)
    add("own projections", "WEO growth 2031 projection", get(D, "WEO_GDPG", "EGY", 2031), 1)
    codes = sorted(D.keys())
    missing = sum(1 for c in CTYS for k in codes if not series(D, k, c))
    add("Where are the data missing", "missing country-indicator pairs", missing, 0)

    # ---------------- checks added with the 66-108 analyses ----------------
    # each one is recomputed here from the raw responses, with no app code

    def srs(code, cty):
        return {y: v for (c, y), v in D.get(code, {}).items() if c == cty}

    # 66 the real exchange rate against the seven
    t0 = 2015
    t1 = min(max(srs("CPI_IX", c).keys()) for c in CTYS if srs("CPI_IX", c))
    t1 = min(t1, min(max(srs("FX", c).keys()) for c in CTYS if srs("FX", c)))
    reals = []
    for c in CTYS:
        if c == "EGY":
            continue
        e0 = srs("FX", "EGY")[t0] / srs("FX", c)[t0]
        e1 = srs("FX", "EGY")[t1] / srs("FX", c)[t1]
        p0 = srs("CPI_IX", "EGY")[t0] / srs("CPI_IX", c)[t0]
        p1 = srs("CPI_IX", "EGY")[t1] / srs("CPI_IX", c)[t1]
        reals.append(((e1 / p1) / (e0 / p0) - 1) * 100)
    reals.sort()
    med_real = reals[len(reals) // 2] if len(reals) % 2 else (reals[len(reals) // 2 - 1] + reals[len(reals) // 2]) / 2
    add("The real exchange rate: the pound against seven currencies", "median real change", med_real, 1)

    # 67 the multiple and the doubling
    ix = srs("CPI_IX", "EGY")
    add("How many times prices multiplied, and when they doubled", "price multiple 2010-2025", ix[2025] / ix[2010], 2)

    # 68 volatility ratio
    inf = srs("CPI_INFL", "EGY")
    a = [v for y, v in inf.items() if 2011 <= y <= 2017]
    b = [v for y, v in inf.items() if 2018 <= y <= 2025]
    def sd_(x):
        m = sum(x) / len(x)
        return (sum((v - m) ** 2 for v in x) / (len(x) - 1)) ** 0.5
    add("Inflation volatility: 2011–2017 against 2018–2025", "volatility ratio", sd_(b) / sd_(a), 2)

    # 69 longest rising run
    ys = sorted(inf)
    run = best = 0
    for i in range(1, len(ys)):
        run = run + 1 if inf[ys[i]] > inf[ys[i - 1]] else 0
        best = max(best, run)
    add("The longest run of years with rising inflation", "longest rising run", best, 0)

    # 70 the one-year lag correlation
    fx = srs("FX", "EGY")
    pairs = []
    # the series' first year is the base, so the first change year is the second one
    for y in sorted(inf)[1:]:
        if y - 1 in fx and y in fx and (y + 1) in inf:
            pairs.append(((fx[y] / fx[y - 1] - 1) * 100, inf[y + 1]))
    n = len(pairs)
    sx = sum(p[0] for p in pairs); sy = sum(p[1] for p in pairs)
    sxx = sum(p[0] ** 2 for p in pairs); syy = sum(p[1] ** 2 for p in pairs); sxy = sum(p[0] * p[1] for p in pairs)
    r_lag = (n * sxy - sx * sy) / (((n * sxx - sx * sx) * (n * syy - sy * sy)) ** 0.5)
    add("The exchange rate's effect on inflation one year later", "one-year lag correlation", r_lag, 2)

    # 71 weakest reserve cover
    res = srs("RES", "EGY"); imp = srs("ITG_M", "EGY")
    cov = {y: res[y] / (imp[y] / 12) for y in res if y in imp and 2000 <= y <= MEAS}
    add("Reserve cover: the weakest and strongest year", "weakest cover in months", min(cov.values()), 1)

    # 72 revenue windows
    rev = srs("FM_REV", "EGY")
    a = [v for y, v in rev.items() if 2015 <= y <= 2019 and y < PROJ_FROM]
    b = [v for y, v in rev.items() if 2021 <= y <= 2025 and y < PROJ_FROM]
    add("Revenue as a share of GDP: two equal windows", "revenue change pp", sum(b) / len(b) - sum(a) / len(a), 1)

    # 73 spending against the peer median
    exp_ = srs("FM_EXP", "EGY")
    y = max(y for y in exp_ if y < PROJ_FROM)
    peers = sorted(v for c in CTYS if c != "EGY" for yy, v in series(D, "FM_EXP", c).items() if yy == y)
    mid = peers[len(peers) // 2] if len(peers) % 2 else (peers[len(peers) // 2 - 1] + peers[len(peers) // 2]) / 2
    add("Public spending against the peer median", "spending gap pp", exp_[y] - mid, 1)

    # 74 primary surplus with an overall deficit
    pbal = srs("FM_PBAL", "EGY"); bal = srs("FM_BAL", "EGY")
    cnt = sum(1 for yy in bal if yy < PROJ_FROM and yy in pbal and pbal[yy] > 0 and bal[yy] < 0)
    add("Years with a primary surplus and an overall deficit", "years with a primary surplus and an overall deficit", cnt, 0)

    # 75 deficit and growth correlation
    growth = srs("WEO_GDPG", "EGY")
    pairs = [(bal[yy], growth[yy]) for yy in sorted(bal) if yy < PROJ_FROM and yy in growth]
    n = len(pairs)
    sx = sum(p[0] for p in pairs); sy = sum(p[1] for p in pairs)
    sxx = sum(p[0] ** 2 for p in pairs); syy = sum(p[1] ** 2 for p in pairs); sxy = sum(p[0] * p[1] for p in pairs)
    add("Deficit and growth: do they move together?", "deficit-growth correlation", (n * sxy - sx * sy) / (((n * sxx - sx * sx) * (n * syy - sy * sy)) ** 0.5), 2)

    # 76 Egypt's 2020 deficit change
    add("2020: who widened the deficit most among the eight", "Egypt deficit change 2019-2020", bal[2020] - bal[2019], 1)

    # 77 the interest bill
    add("Interest against nominal growth: is the interest bill faster?", "interest bill pp of GDP", pbal[MEAS] - bal[MEAS], 1)

    # 78 the debt in dollars
    debt = srs("WEO_DEBT", "EGY"); gdp_usd = srs("WEO_GDP", "EGY")
    y1 = max(y for y in debt if y < PROJ_FROM)
    add("The debt in dollars: from where to where", "debt in dollars change pct",
        (debt[y1] * gdp_usd[y1]) / (debt[2015] * gdp_usd[2015]) * 100 - 100, 0)

    # 79 the decomposition remainder
    gx = srs("GDP_XDC", "EGY")
    dsum = gsum = 0.0
    for yy in range(y1 - 4, y1 + 1):
        if yy not in gx or (yy - 1) not in gx or yy not in bal or (yy - 1) not in debt:
            continue
        g = gx[yy] / gx[yy - 1] - 1
        dsum += (-bal[yy]) / (1 + g)
        gsum += -(g / (1 + g)) * debt[yy - 1]
    actual = debt[y1] - debt[y1 - 5]
    add("Decomposing the debt ratio: deficit against the growth effect", "unexplained remainder pp", actual - dsum - gsum, 1)

    # 80 debt per person
    pc = srs("WEO_GDPPC", "EGY")
    pop = gdp_usd[y1] / pc[y1]
    add("Government debt per person in dollars", "debt per person USD", debt[y1] / 100 * gdp_usd[y1] / pop, 0)

    # 81 years above 90
    add("Years above 80% and 90% of GDP", "years above 90", sum(1 for yy, v in debt.items() if yy < PROJ_FROM and v > 90), 0)

    # 84 effective number of fx sources
    rm = srs("BOP_REMIT", "EGY"); sv = srs("BOP_SERV", "EGY"); fd = srs("BOP_FDI", "EGY"); ex = srs("ITG_X", "EGY")
    parts = [max(0.0, rm[2025]), max(0.0, sv[2025]), max(0.0, fd[2025]), max(0.0, ex[2025])]
    tot = sum(parts)
    hhi = sum((p / tot) ** 2 for p in parts)
    add("Concentration of foreign-exchange sources", "effective number of sources", 1 / hhi, 2)

    # 85 the current-account change
    cab = srs("BOP_CAB", "EGY")
    add("Decomposing the current-account change from 2021 to 2025", "current account change bn", (cab[2025] - cab[2021]) / 1e9, 1)

    # 86 export cover window
    a = [ex[y] / imp[y] * 100 for y in range(2021, 2026) if y in ex and y in imp]
    add("Export cover of imports: two windows", "export cover 2021-2025", sum(a) / len(a), 1)

    # 87 coefficient of variation of remittances
    a = [rm[y] for y in sorted(rm) if 2010 <= y <= MEAS]
    m = sum(a) / len(a)
    s_ = (sum((v - m) ** 2 for v in a) / (len(a) - 1)) ** 0.5
    add("Which inflow is steadier: remittances or foreign investment?", "remittances coefficient of variation", s_ / abs(m), 2)

    # 91 the real output index
    idx = 100.0
    for yy in sorted(growth):
        if 1980 < yy < PROJ_FROM:
            idx *= 1 + growth[yy] / 100
    add("Real output accumulated since 1980", "real output index 2025", idx, 0)

    # 94 the Okun slope
    un = srs("WEO_UNEMP", "EGY")
    pairs = []
    for yy in sorted(un):
        if yy < PROJ_FROM and (yy - 1) in un and yy in growth:
            pairs.append((growth[yy], un[yy] - un[yy - 1]))
    n = len(pairs)
    sx = sum(p[0] for p in pairs); sy = sum(p[1] for p in pairs)
    sxx = sum(p[0] ** 2 for p in pairs); sxy = sum(p[0] * p[1] for p in pairs)
    add("Okun's coefficient: how much unemployment moves per point of growth", "slope", (n * sxy - sx * sy) / (n * sxx - sx * sx), 2)

    # 97 the two valuations of the economy
    y97 = max(y for y in gx if y < PROJ_FROM and y in gdp_usd and y in fx)
    add("The economy valued two ways: WEO dollars against local GDP over the exchange rate", "Egypt valuation gap pct",
        (gx[y97] / fx[y97]) / gdp_usd[y97] * 100 - 100, 1)

    # 100 how many years are projections
    proj = 0
    for code in codes:
        for (c, yy) in D[code]:
            if c == "EGY" and yy >= PROJ_FROM:
                proj += 1
    add("How much of each indicator is projection, not measurement", "projection years for Egypt", proj, 0)

    # 102 Libya's break
    lix = srs("CPI_IX", "LBY")
    add("Libya's series break: a published figure that is not deflation", "index ratio 2025 over 2024", lix[2025] / lix[2024], 4)

    # 105 years of deficit cover
    add("How many years of deficit do the reserves fund?", "reserves over the 2025 deficit", res[2025] / abs(cab[2025]), 1)

    # 104 reserves against broad money in dollars
    bm = srs("BM", "EGY")
    add("Reserves against the dollar value of broad money", "reserve cover of broad money pct", res[2025] / (bm[2025] / fx[2025]) * 100, 1)

    # 90 services share peak
    add("Services as a share of GDP: the peak and now", "services peak share of GDP",
        max(v / gdp_usd[yy] * 100 for yy, v in sv.items() if yy < PROJ_FROM and yy in gdp_usd), 1)

    # 89 goods deficit per person
    goods = srs("BOP_GOODS", "EGY")
    add("The goods deficit per person in dollars", "goods deficit per person 2025", abs(goods[2025]) / pop, 0)

    return C

def render(lang):
    url = "file://" + APP + "?lang=" + lang + "#analyses"
    p = subprocess.run(["google-chrome", "--headless=new", "--disable-gpu", "--no-sandbox", "--hide-scrollbars",
                        "--virtual-time-budget=20000", "--dump-dom", url],
                       capture_output=True, text=True, timeout=240)
    return p.stdout

def cards(dom):
    """-> {number: (title, plain text)} for every analysis card in the DOM.

    Keyed by the card's own number, not by DOM position: the analyses screen groups
    cards by section, so the DOM order is not the number order once later analyses
    are added to earlier sections."""
    out = {}
    for m in re.finditer(r'<section class="ana" id="a(\d+)".*?</section>', dom, re.S):
        raw = m.group(0)
        tm = re.search(r'<h4 class="ana-t">(.*?)</h4>', raw, re.S)
        title = H.unescape(re.sub(r"<[^>]+>", "", tm.group(1))) if tm else ""
        out[int(m.group(1))] = (title, H.unescape(re.sub(r"<[^>]+>", " ", raw)))
    return out

def find_card(cardlist, title):
    for n in cardlist:
        if title.lower() in cardlist[n][0].lower():
            return n, cardlist[n][1]
    return None, ""

def numbers(text):
    out = []
    for tok in re.findall(r"[-−]?\d[\d,]*(?:\.\d+)?", text):
        try:
            out.append(float(tok.replace(",", "").replace("−", "-")))
        except ValueError:
            pass
    return out

def main():
    live = "--no-live" not in sys.argv
    D = load()
    checks = build_checks(D)
    doms = {lg: render(lg) for lg in ("ar", "en")}
    cardlists = {lg: cards(dom) for lg, dom in doms.items()}
    results = []
    for ch in checks:
        exp = ch["value"] / ch["scale"]
        tol = 0.5 * (10 ** -ch["dec"]) + 1e-9
        row = dict(title=ch["title"], label=ch["label"], expected=round(exp, ch["dec"] + 3), decimals=ch["dec"])
        n_en, _ = find_card(cardlists["en"], ch["title"])
        for lg in ("ar", "en"):
            n, txt = (n_en, cardlists[lg].get(n_en, ("", ""))[1]) if n_en else (None, "")
            row["analysis"] = n
            cands = numbers(txt)
            hit = any(abs(v - exp) <= tol for v in cands)
            row[lg] = hit
            if not hit:
                row[lg + "_nearest"] = sorted(cands, key=lambda v: abs(v - exp))[:4] if cands else "card not found"
        row["pass"] = row["ar"] and row["en"]
        results.append(row)

    live_rows = []
    if live:
        for code, ag, fl, key, cty, year in [
            ("CPI_INFL", "IMF.STA", "CPI", "{C}.CPI._T.YOY_PCH_PA_PT.A", "EGY", 2025),
            ("RES", "IMF.STA", "IL", "{C}.TRGMV_REVS.USD.A", "EGY", 2025),
            ("FM_BAL", "IMF.FAD", "FM", "{C}.GNLB_S13_POGDP_PT.A", "EGY", 2025),
            ("WEO_DEBT", "IMF.RES", "WEO", "{C}.GGXWDG_NGDP.A", "EGY", 2024),
            ("BOP_CAB", "IMF.STA", "BOP", "{C}.NETCD_T.CAB.USD.A", "EGY", 2025),
            ("ITG_M", "IMF.STA", "ITG", "{C}.MG.CIF_USD.A", "EGY", 2024),
        ]:
            url = "%s/data/%s,%s/%s" % (API, ag, fl, key.replace("{C}", cty))
            live_val = None
            try:
                txt = urllib.request.urlopen(url, timeout=90).read().decode("utf-8", "replace")
                m = re.search(r'TIME_PERIOD="%d"\s+OBS_VALUE="([-0-9.Ee+]+)"' % year, txt)
                live_val = float(m.group(1)) if m else None
            except Exception:
                pass
            stored = get(D, code, cty, year)
            live_rows.append(dict(indicator=code, country=cty, year=year, stored=stored, live=live_val,
                                  match=(live_val is not None and stored is not None and abs(live_val - stored) < 1e-6)))
    passed = sum(1 for r in results if r["pass"])
    summary = dict(generated_utc=datetime.datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ"),
                   app=os.path.basename(APP), app_bytes=os.path.getsize(APP), raw_files=len(os.listdir(RAW)),
                   checks_total=len(results), checks_passed=passed,
                   checks_failed=[r for r in results if not r["pass"]],
                   live_refetch=live_rows,
                   live_all_match=all(r["match"] for r in live_rows) if live_rows else None,
                   results=results)
    json.dump(summary, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("checks: %d/%d passed" % (passed, len(results)))
    for r in summary["checks_failed"]:
        print("  FAIL", r["label"], "expected", r["expected"], "ar:", r.get("ar"), "en:", r.get("en"), r.get("ar_nearest"), r.get("en_nearest"))
    if live_rows:
        print("live re-fetch: %d/%d match" % (sum(1 for r in live_rows if r["match"]), len(live_rows)))
        for r in live_rows:
            if not r["match"]:
                print("  LIVE MISMATCH", r)
    print("wrote", OUT)

if __name__ == "__main__":
    main()
