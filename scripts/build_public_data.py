#!/usr/bin/env python3
"""公開用CSV(public/data/*.csv)と独自指標の感度分析結果(lib/sensitivityData.ts)を生成する。

入力はサイト本体が使っている data/ 配下のJSONのみ。再実行で同じ結果になる。
  python3 scripts/build_public_data.py

- 母数は政令指定都市の区と東京都特別区部の集計行を除く1,741市区町村
  (lib/municipalities.ts の getMunicipalities() と同じ基準)。
- 人口・年齢構成・世帯は令和7年国勢調査確定値(data/population-2025.json /
  data/households-2025.json)を重ねる(lib/city2025.ts と同じ考え方)。
- 独自スコアは lib/compositeScores.ts の計算をそのまま再現する
  (標準化の母集団・対象条件・符号まで同一)。感度分析はその重みだけを変える。
- 欠測は空欄。0で埋めない。
"""
import csv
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
hh2025 = load("data/households-2025.json")["values"]  # code -> [総世帯数, 単独世帯数]
tax = load("data/taxable-income-r7.json")["values"]
life = {u["code"]: u for u in load("data/life-expectancy-r2.json")["units"]}

muni = [
    c
    for c in cities
    if len(c["name"].split()) != 3 and c["name"] != "東京都 特別区部"
]
muni.sort(key=lambda c: c["code"])
assert len(muni) == 1741, len(muni)


def pref_name(c):
    parts = c["name"].split()
    return parts[0], " ".join(parts[1:])


def fmt(v, digits=None):
    if v is None:
        return ""
    if digits is not None:
        return f"{v:.{digits}f}"
    return v


def write_csv(filename, header, rows):
    path = os.path.join(ROOT, "public", "data", filename)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f)
        w.writerow(header)
        w.writerows(rows)
    print(filename, len(rows), "rows")


# ---------------------------------------------------------------- 人口・年齢・世帯
rows = []
for c in muni:
    pref, name = pref_name(c)
    pop, child, elderly = pop2025[c["code"]]
    hh = hh2025.get(c["code"])
    area = c.get("area")
    day, night = c.get("daytimePopulation"), c.get("nighttimePopulation")
    rows.append(
        [
            c["code"],
            pref,
            name,
            pop,
            child,
            elderly,
            fmt(elderly / pop * 100, 1),
            fmt(child / pop * 100, 1),
            hh[0] if hh else "",
            hh[1] if hh else "",
            fmt(hh[1] / hh[0] * 100, 1) if hh and hh[0] else "",
            fmt(area, 2),
            fmt(round(pop / area)) if area else "",
            fmt(day),
            fmt(night),
            fmt(day / night * 100, 1) if day and night else "",
            fmt(c.get("foreignPopulation")),
            fmt(
                c["foreignPopulation"] / c["population"] * 100, 2
            )
            if c.get("foreignPopulation") is not None and c["population"] > 0
            else "",
        ]
    )
write_csv(
    "municipalities-population.csv",
    [
        "自治体コード",
        "都道府県",
        "市区町村",
        "人口_2025年国勢調査(人)",
        "0-14歳人口_2025年(人)",
        "65歳以上人口_2025年(人)",
        "高齢化率_2025年(%)",
        "子ども人口割合_2025年(%)",
        "世帯数_2025年(世帯)",
        "単独世帯数_2025年(世帯)",
        "単独世帯割合_2025年(%)",
        "面積(km2)",
        "人口密度_2025年(人/km2)",
        "昼間人口_2020年国勢調査(人)",
        "夜間人口_2020年国勢調査(人)",
        "昼夜間人口比率_2020年(%)",
        "外国人人口_2020年国勢調査(人)",
        "外国人人口割合_2020年(%)",
    ],
    rows,
)

# ---------------------------------------------------------------- 財政・所得
rows = []
for c in muni:
    pref, name = pref_name(c)
    t = tax.get(c["code"])
    rev, ltax = c.get("totalRevenue"), c.get("localTax")
    rows.append(
        [
            c["code"],
            pref,
            name,
            fmt(c.get("financeIndex"), 2),
            fmt(c.get("ordinaryBalanceRatio"), 1),
            fmt(c.get("realDebtServiceRatio"), 1),
            fmt(ltax / rev * 100, 1) if rev and ltax is not None else "",
            fmt(rev),
            fmt(ltax),
            fmt(t["tp"]) if t else "",
            fmt(t["ti"] / t["tp"] / 10, 1) if t and t["tp"] else "",
            fmt(t["kei"]) if t else "",
        ]
    )
write_csv(
    "municipalities-finance-income.csv",
    [
        "自治体コード",
        "都道府県",
        "市区町村",
        "財政力指数_2022年度決算3か年平均",
        "経常収支比率_2022年度決算(%)",
        "実質公債費比率_2022年度決算3か年平均(%)",
        "歳入に占める地方税の割合_2022年度決算(%)",
        "歳入総額_2022年度決算(千円)",
        "地方税_2022年度決算(千円)",
        "住民税納税義務者数_令和7年度課税(人)",
        "納税義務者1人あたり課税対象所得_令和7年度課税(万円)",
        "軽自動車四輪乗用自家用台数_令和7年度課税(台)",
    ],
    rows,
)

# ---------------------------------------------------------------- 医療・寿命・出生
rows = []
for c in muni:
    pref, name = pref_name(c)
    pop = pop2025[c["code"]][0]
    elderly = pop2025[c["code"]][2]
    le = life.get(c["code"])

    def per100k(key):
        v = c.get(key)
        return fmt(v / pop * 100000, 1) if v is not None else ""

    rows.append(
        [
            c["code"],
            pref,
            name,
            fmt(c.get("doctorsCount")),
            per100k("doctorsCount"),
            fmt(c.get("dentistsCount")),
            per100k("dentistsCount"),
            fmt(c.get("pharmacistsCount")),
            per100k("pharmacistsCount"),
            fmt(c.get("hospitalCount")),
            fmt(c.get("clinicCount")),
            fmt(c.get("elderlyHomeCount")),
            fmt(c["elderlyHomeCount"] / (elderly / 1000), 2)
            if c.get("elderlyHomeCount") is not None and elderly
            else "",
            fmt(le["male"], 1) if le else "",
            fmt(le["female"], 1) if le else "",
            fmt(c.get("birthRate"), 2),
            fmt(c.get("births")),
            fmt(c.get("deaths")),
        ]
    )
write_csv(
    "municipalities-health.csv",
    [
        "自治体コード",
        "都道府県",
        "市区町村",
        "医師数_2022年勤務地ベース(人)",
        "人口10万人あたり医師数_2022年医師数/2025年人口(人)",
        "歯科医師数_2022年勤務地ベース(人)",
        "人口10万人あたり歯科医師数_2022年歯科医師数/2025年人口(人)",
        "薬剤師数_2022年勤務地ベース(人)",
        "人口10万人あたり薬剤師数_2022年薬剤師数/2025年人口(人)",
        "病院数_2023年(施設)",
        "診療所数_2023年(施設)",
        "老人ホーム数_2023年度(施設)",
        "高齢者1000人あたり老人ホーム数_2023年度施設数/2025年高齢者人口(施設)",
        "平均寿命男性_令和2年市区町村別生命表(歳)",
        "平均寿命女性_令和2年市区町村別生命表(歳)",
        "合計特殊出生率_2018-2022年5年計",
        "出生数_2023年(人)",
        "死亡数_2023年(人)",
    ],
    rows,
)

# ---------------------------------------------------------------- 独自スコア(lib/compositeScores.ts の再現)
def zscores(values):
    mean = sum(values) / len(values)
    sd = math.sqrt(sum((v - mean) ** 2 for v in values) / len(values))
    return [(v - mean) / sd for v in values]


def build_score(base, components):
    """components: [(表示名, 符号, 値のリスト)]。等重みスコアと構成Z値を返す。"""
    zs = [(label, sign, zscores(vals)) for label, sign, vals in components]
    scores = [
        sum(sign * z[i] for _, sign, z in zs) for i in range(len(base))
    ]
    return zs, scores


def ranks_of(order):
    """order: スコア降順のインデックス列。index -> 順位(1始まり)"""
    return {idx: r + 1 for r, idx in enumerate(order)}


SCORES = {}

# 財政健全度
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
SCORES["fiscal"] = (
    "財政健全度スコア",
    base,
    [
        ("財政力指数", +1, [c["financeIndex"] for c in base]),
        ("経常収支比率", -1, [c["ordinaryBalanceRatio"] for c in base]),
        ("歳入に占める地方税の割合", +1, [c["localTax"] / c["totalRevenue"] * 100 for c in base]),
        ("実質公債費比率", -1, [c["realDebtServiceRatio"] for c in base]),
    ],
    None,
)

# 高齢者支援体制(高齢化率上位300に限定。Z化は限定前の母集団で行う=本体と同じ)
base_all = [
    c
    for c in muni
    if c["population"] >= 3000
    and c.get("elderlyPopulation") is not None
    and c.get("doctorsCount") is not None
    and c.get("elderlyHomeCount") is not None
    and c.get("singleHouseholds") is not None
    and c.get("households")
]
aging = [c["elderlyPopulation"] / c["population"] * 100 for c in base_all]
top300 = sorted(range(len(base_all)), key=lambda i: -aging[i])[:300]
SCORES["elderly"] = (
    "高齢者支援体制スコア",
    base_all,
    [
        ("人口10万人あたり医師数", +1, [c["doctorsCount"] / c["population"] * 100000 for c in base_all]),
        (
            "高齢者1,000人あたり老人ホーム数",
            +1,
            [
                c["elderlyHomeCount"] / (c["elderlyPopulation"] / 1000)
                if c["elderlyPopulation"] > 0
                else 0
                for c in base_all
            ],
        ),
        ("単独世帯の割合", -1, [c["singleHouseholds"] / c["households"] * 100 for c in base_all]),
    ],
    set(top300),
)

# 子育て世代吸引力
base = [
    c
    for c in muni
    if c["population"] >= 3000
    and c.get("daycareCount") is not None
    and c.get("childPopulation")
    and c.get("youngAdultNetMigration") is not None
    and c.get("marriages") is not None
]
SCORES["youngFamily"] = (
    "子育て世代吸引力指数",
    base,
    [
        ("子ども1,000人あたり保育施設数", +1, [c["daycareCount"] / (c["childPopulation"] / 1000) for c in base]),
        ("20代の純移動率", +1, [c["youngAdultNetMigration"] / c["population"] * 100 for c in base]),
        ("婚姻率", +1, [c["marriages"] / c["population"] * 1000 for c in base]),
    ],
    None,
)

# 生活基盤充実度
base = [
    c
    for c in muni
    if c["population"] >= 3000
    and c.get("vacantHouseCount") is not None
    and c.get("totalHousingCount")
    and c.get("retailStoreCount") is not None
    and c.get("restaurantCount") is not None
    and c.get("communityCenterCount") is not None
]
SCORES["living"] = (
    "生活基盤充実度指数",
    base,
    [
        ("人口1,000人あたり小売店・飲食店数", +1, [(c["retailStoreCount"] + c["restaurantCount"]) / c["population"] * 1000 for c in base]),
        ("人口1万人あたり公民館数", +1, [c["communityCenterCount"] / c["population"] * 10000 for c in base]),
        ("空き家率", -1, [c["vacantHouseCount"] / c["totalHousingCount"] * 100 for c in base]),
    ],
    None,
)

computed = {}
for key, (label, base, components, subset) in SCORES.items():
    zs, scores = build_score(base, components)
    target = sorted(subset) if subset is not None else list(range(len(base)))
    order = sorted(target, key=lambda i: -scores[i])
    computed[key] = {
        "label": label,
        "base": base,
        "zs": zs,
        "scores": scores,
        "target": target,
        "order": order,
        "ranks": ranks_of(order),
    }
    print(label, "対象", len(target), "1位", base[order[0]]["name"], round(scores[order[0]], 2))

# 独自スコアCSV(対象外は空欄)
by_code = {}
for key, d in computed.items():
    for i in d["target"]:
        by_code.setdefault(d["base"][i]["code"], {})[key] = (
            d["scores"][i],
            d["ranks"][i],
            len(d["target"]),
        )
rows = []
for c in muni:
    pref, name = pref_name(c)
    row = [c["code"], pref, name]
    for key in ["fiscal", "elderly", "youngFamily", "living"]:
        v = by_code.get(c["code"], {}).get(key)
        row += [fmt(v[0], 3) if v else "", v[1] if v else "", v[2] if v else ""]
    rows.append(row)
write_csv(
    "municipalities-composite-scores.csv",
    [
        "自治体コード",
        "都道府県",
        "市区町村",
        "財政健全度スコア",
        "財政健全度スコア順位",
        "財政健全度スコア対象自治体数",
        "高齢者支援体制スコア",
        "高齢者支援体制スコア順位",
        "高齢者支援体制スコア対象自治体数",
        "子育て世代吸引力指数",
        "子育て世代吸引力指数順位",
        "子育て世代吸引力指数対象自治体数",
        "生活基盤充実度指数",
        "生活基盤充実度指数順位",
        "生活基盤充実度指数対象自治体数",
    ],
    rows,
)

# ---------------------------------------------------------------- 感度分析
# 各構成指標の重みだけを2倍(他は1倍)にしたときの順位変動を、等重みと比較する。
sensitivity = []
for key, d in computed.items():
    scenarios = []
    top10_all = set(d["order"][:10])
    for ci, (label, sign, z) in enumerate(d["zs"]):
        alt = [
            d["scores"][i] + sign * z[i]  # 対象指標をもう1回分足す=重み2倍
            for i in range(len(d["base"]))
        ]
        alt_order = sorted(d["target"], key=lambda i: -alt[i])
        alt_ranks = ranks_of(alt_order)
        moves = [
            (abs(alt_ranks[i] - d["ranks"][i]), i, d["ranks"][i], alt_ranks[i])
            for i in d["target"]
        ]
        moves.sort(reverse=True)
        top10_alt = set(alt_order[:10])
        top10_all &= top10_alt
        # 順位相関(スピアマン): 順位同士のピアソン相関
        xs = [d["ranks"][i] for i in d["target"]]
        ys = [alt_ranks[i] for i in d["target"]]
        mx, my = statistics.mean(xs), statistics.mean(ys)
        rho = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / math.sqrt(
            sum((x - mx) ** 2 for x in xs) * sum((y - my) ** 2 for y in ys)
        )
        scenarios.append(
            {
                "doubled": label,
                "top10Overlap": len(top10_alt & set(d["order"][:10])),
                "spearman": round(rho, 3),
                "medianRankMove": statistics.median([m[0] for m in moves]),
                "movedOver50": sum(1 for m in moves if m[0] > 50),
                "biggestMover": {
                    "name": d["base"][moves[0][1]]["name"],
                    "from": moves[0][2],
                    "to": moves[0][3],
                },
                "newTop10": [
                    d["base"][i]["name"]
                    for i in alt_order[:10]
                    if i not in set(d["order"][:10])
                ],
            }
        )
    sensitivity.append(
        {
            "key": key,
            "label": d["label"],
            "n": len(d["target"]),
            "baseTop10": [d["base"][i]["name"] for i in d["order"][:10]],
            "stableTop10": [
                d["base"][i]["name"] for i in d["order"][:10] if i in top10_all
            ],
            "scenarios": scenarios,
        }
    )
    print(json.dumps(sensitivity[-1], ensure_ascii=False, indent=1))

ts = (
    "// scripts/build_public_data.py が実データから計算して生成する感度分析の結果。\n"
    "// 手で編集しないこと。再計算は `python3 scripts/build_public_data.py`。\n"
    "// 各構成指標の重みだけを2倍(他は1倍)にした順位と、等重みの順位との比較。\n"
    "export type SensitivityScenario = {\n"
    "  doubled: string;\n"
    "  top10Overlap: number;\n"
    "  spearman: number;\n"
    "  medianRankMove: number;\n"
    "  movedOver50: number;\n"
    "  biggestMover: { name: string; from: number; to: number };\n"
    "  newTop10: string[];\n"
    "};\n"
    "export type SensitivityResult = {\n"
    "  key: string;\n"
    "  label: string;\n"
    "  n: number;\n"
    "  baseTop10: string[];\n"
    "  stableTop10: string[];\n"
    "  scenarios: SensitivityScenario[];\n"
    "};\n"
    "export const SENSITIVITY: SensitivityResult[] = "
    + json.dumps(sensitivity, ensure_ascii=False, indent=2)
    + ";\n"
)
with open(os.path.join(ROOT, "lib", "sensitivityData.ts"), "w", encoding="utf-8") as f:
    f.write(ts)
print("lib/sensitivityData.ts written")
