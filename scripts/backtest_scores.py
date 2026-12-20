#!/usr/bin/env python3
"""独自スコアの事後検証(準・事後検証)を実データで計算し、lib/backtestData.ts を生成する。

  python3 scripts/backtest_scores.py

設計と限界(重要):
- スコアは lib/compositeScores.ts の計算をそのまま再現する(対象条件・標準化の
  母集団・符号まで同一)。分母の人口は令和2年(2020年)国勢調査(cities.json)。
- ただし構成指標の調査年は2020年でそろっていない(財政指標は2022年度決算、
  保育施設・婚姻などは2023年頃)。つまりスコアは「2020年時点で知り得た情報」
  だけでは作られておらず、2020→2025年の人口変化の一部は構成指標の測定時期と
  重なる。したがってこれは純粋な予測の検証ではなく、「スコア上位の自治体は
  その後(2025年国勢調査まで)実際にどうなったか」の事後確認である。
- リポジトリ内に財政力指数の過去年次系列はない(data/cities.json に
  financeIndexHistory は未収録)ため、「財政スコア→その後の財政力指数変化」は
  検証できない。検証可能なのは人口・子ども人口の実績のみ。
- 結果指標: 2020→2025年の総人口増減率、子ども人口(0-14歳)増減率、
  人口が増えた自治体の割合。出典は総務省統計局「国勢調査」令和2年・令和7年。
- 比較軸: スコア5分位ごとの中央値、上位100と全体、順位相関(Spearman)。
  あわせて単独指標(財政力指数のみ、20代純移動率のみ)との順位相関を出し、
  複合スコアが単独指標と何が違うかを示す。
- 母数は政令指定都市の区と東京都特別区部の集計行を除く市区町村
  (lib/municipalities.ts と同じ基準)。2020年人口0の双葉町は増減率が
  定義できないため結果指標の計算から除く。
"""
import json
import math
import os
import statistics

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def load(path):
    with open(os.path.join(ROOT, path), encoding="utf-8") as f:
        return json.load(f)


cities = load("data/cities.json")
pop2025 = load("data/population-2025.json")["values"]  # code -> [総人口, 0-14歳, 65歳以上]

muni = [
    c
    for c in cities
    if len(c["name"].split()) != 3 and c["name"] != "東京都 特別区部"
]


def zscores(values):
    mean = statistics.mean(values)
    sd = statistics.pstdev(values)
    return [(v - mean) / sd for v in values]


def outcome(c):
    """2020→2025年の実績。定義できなければ None。"""
    g = pop2025.get(c["code"])
    if not g or c["population"] <= 0:
        return None
    pop_rate = (g[0] - c["population"]) / c["population"] * 100
    child_rate = None
    if c.get("childPopulation"):
        child_rate = (g[1] - c["childPopulation"]) / c["childPopulation"] * 100
    return {"popRate": pop_rate, "childRate": child_rate, "grew": g[0] > c["population"]}


def ranks(values):
    order = sorted(range(len(values)), key=lambda i: values[i])
    r = [0.0] * len(values)
    i = 0
    while i < len(order):
        j = i
        while j + 1 < len(order) and values[order[j + 1]] == values[order[i]]:
            j += 1
        avg = (i + j) / 2 + 1
        for k in range(i, j + 1):
            r[order[k]] = avg
        i = j + 1
    return r


def spearman(xs, ys):
    pairs = [(x, y) for x, y in zip(xs, ys) if x is not None and y is not None]
    if len(pairs) < 3:
        return None
    rx = ranks([p[0] for p in pairs])
    ry = ranks([p[1] for p in pairs])
    mx, my = statistics.mean(rx), statistics.mean(ry)
    num = sum((a - mx) * (b - my) for a, b in zip(rx, ry))
    den = math.sqrt(sum((a - mx) ** 2 for a in rx) * sum((b - my) ** 2 for b in ry))
    return num / den if den else None


def median(vals):
    vals = [v for v in vals if v is not None]
    return statistics.median(vals) if vals else None


def summarize(key, label, scored, single_label, single_values):
    """scored: [(city, score)] スコア降順。single_values: code -> 単独指標値"""
    rows = []
    for c, score in scored:
        o = outcome(c)
        if o is None:
            continue
        rows.append({"city": c, "score": score, **o})
    n = len(rows)
    # 5分位(上位から Q1..Q5)
    quintiles = []
    for q in range(5):
        part = rows[q * n // 5 : (q + 1) * n // 5]
        quintiles.append(
            {
                "label": f"上位{20*(q+1)}%まで" if q == 0 else f"{20*q}〜{20*(q+1)}%",
                "n": len(part),
                "popRateMedian": round(median([r["popRate"] for r in part]), 2),
                "childRateMedian": round(median([r["childRate"] for r in part]), 2),
                "grewShare": round(sum(r["grew"] for r in part) / len(part) * 100, 1),
            }
        )
    top100 = rows[:100]
    result = {
        "key": key,
        "label": label,
        "n": n,
        "quintiles": quintiles,
        "top100": {
            "popRateMedian": round(median([r["popRate"] for r in top100]), 2),
            "childRateMedian": round(median([r["childRate"] for r in top100]), 2),
            "grewShare": round(sum(r["grew"] for r in top100) / len(top100) * 100, 1),
            "names": [r["city"]["name"] for r in top100[:10]],
        },
        "all": {
            "popRateMedian": round(median([r["popRate"] for r in rows]), 2),
            "childRateMedian": round(median([r["childRate"] for r in rows]), 2),
            "grewShare": round(sum(r["grew"] for r in rows) / n * 100, 1),
        },
        "spearmanPop": round(spearman([r["score"] for r in rows], [r["popRate"] for r in rows]), 3),
        "spearmanChild": round(
            spearman([r["score"] for r in rows], [r["childRate"] for r in rows]), 3
        ),
        "singleLabel": single_label,
        "singleSpearmanPop": round(
            spearman([single_values.get(r["city"]["code"]) for r in rows], [r["popRate"] for r in rows]),
            3,
        ),
        "singleSpearmanChild": round(
            spearman(
                [single_values.get(r["city"]["code"]) for r in rows],
                [r["childRate"] for r in rows],
            ),
            3,
        ),
    }
    return result


# --- 財政健全度スコア(lib/compositeScores.ts getFiscalHealthScores の再現) ---
base = [
    c
    for c in muni
    if c["population"] >= 3000
    and c.get("financeIndex") is not None
    and c.get("ordinaryBalanceRatio") is not None
    and c.get("totalRevenue")
    and c.get("localTax") is not None
    and c.get("realDebtServiceRatio") is not None
]
zf = zscores([c["financeIndex"] for c in base])
zb = zscores([c["ordinaryBalanceRatio"] for c in base])
zt = zscores([c["localTax"] / c["totalRevenue"] * 100 for c in base])
zd = zscores([c["realDebtServiceRatio"] for c in base])
fiscal = sorted(
    [(c, zf[i] - zb[i] + zt[i] - zd[i]) for i, c in enumerate(base)],
    key=lambda t: -t[1],
)

# --- 子育て世代吸引力指数(getYoungFamilyAttractivenessScores の再現) ---
base_y = [
    c
    for c in muni
    if c["population"] >= 3000
    and c.get("daycareCount") is not None
    and c.get("childPopulation")
    and c.get("youngAdultNetMigration") is not None
    and c.get("marriages") is not None
]
zday = zscores([c["daycareCount"] / (c["childPopulation"] / 1000) for c in base_y])
zmig = zscores([c["youngAdultNetMigration"] / c["population"] * 100 for c in base_y])
zmar = zscores([c["marriages"] / c["population"] * 1000 for c in base_y])
young = sorted(
    [(c, zday[i] + zmig[i] + zmar[i]) for i, c in enumerate(base_y)],
    key=lambda t: -t[1],
)

# --- 生活基盤充実度指数(getLivingInfrastructureScores の再現) ---
base_l = [
    c
    for c in muni
    if c["population"] >= 3000
    and c.get("vacantHouseCount") is not None
    and c.get("totalHousingCount")
    and c.get("retailStoreCount") is not None
    and c.get("restaurantCount") is not None
    and c.get("communityCenterCount") is not None
]
zvac = zscores([c["vacantHouseCount"] / c["totalHousingCount"] * 100 for c in base_l])
zcom = zscores(
    [(c["retailStoreCount"] + c["restaurantCount"]) / c["population"] * 1000 for c in base_l]
)
zcc = zscores([c["communityCenterCount"] / c["population"] * 10000 for c in base_l])
living = sorted(
    [(c, zcom[i] + zcc[i] - zvac[i]) for i, c in enumerate(base_l)],
    key=lambda t: -t[1],
)

results = [
    summarize(
        "fiscal",
        "財政健全度スコア",
        fiscal,
        "財政力指数のみ",
        {c["code"]: c.get("financeIndex") for c in muni},
    ),
    summarize(
        "youngFamily",
        "子育て世代吸引力指数",
        young,
        "20代純移動率のみ",
        {
            c["code"]: (c["youngAdultNetMigration"] / c["population"] * 100)
            if c.get("youngAdultNetMigration") is not None and c["population"] > 0
            else None
            for c in muni
        },
    ),
    summarize(
        "living",
        "生活基盤充実度指数",
        living,
        "人口1,000人あたり小売店・飲食店数のみ",
        {
            c["code"]: ((c["retailStoreCount"] + c["restaurantCount"]) / c["population"] * 1000)
            if c.get("retailStoreCount") is not None
            and c.get("restaurantCount") is not None
            and c["population"] > 0
            else None
            for c in muni
        },
    ),
]

for r in results:
    print(r["label"], "n=", r["n"], "spearmanPop=", r["spearmanPop"],
          "child=", r["spearmanChild"], "single=", r["singleSpearmanPop"], r["singleSpearmanChild"])
    for q in r["quintiles"]:
        print("  ", q)
    print("   top100", r["top100"]["popRateMedian"], r["top100"]["childRateMedian"], r["top100"]["grewShare"], r["top100"]["names"][:5])
    print("   all", r["all"])

out = (
    "// scripts/backtest_scores.py が実データから計算して生成する事後検証の結果。\n"
    "// 手で編集しないこと。再計算は `python3 scripts/backtest_scores.py`。\n"
    "// スコアは lib/compositeScores.ts の再現(分母人口は2020年国勢調査、\n"
    "// 構成指標は2022年度決算・2023年頃の値を含む)。結果指標は2020→2025年の\n"
    "// 国勢調査実績。構成指標の測定時期と結果期間が一部重なるため、純粋な\n"
    "// 予測検証ではなく事後確認である(詳細は app/methodology/page.tsx)。\n"
    "export type BacktestQuintile = {\n"
    "  label: string;\n  n: number;\n  popRateMedian: number;\n"
    "  childRateMedian: number;\n  grewShare: number;\n};\n"
    "export type BacktestResult = {\n"
    "  key: string;\n  label: string;\n  n: number;\n"
    "  quintiles: BacktestQuintile[];\n"
    "  top100: { popRateMedian: number; childRateMedian: number; grewShare: number; names: string[] };\n"
    "  all: { popRateMedian: number; childRateMedian: number; grewShare: number };\n"
    "  spearmanPop: number;\n  spearmanChild: number;\n"
    "  singleLabel: string;\n  singleSpearmanPop: number;\n  singleSpearmanChild: number;\n};\n"
    "export const BACKTEST: BacktestResult[] = "
    + json.dumps(results, ensure_ascii=False, indent=2)
    + ";\n"
)
with open(os.path.join(ROOT, "lib", "backtestData.ts"), "w", encoding="utf-8") as f:
    f.write(out)
print("wrote lib/backtestData.ts")
