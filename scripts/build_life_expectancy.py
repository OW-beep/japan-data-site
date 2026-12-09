#!/usr/bin/env python3
# ------------------------------------------------------------------
# 厚生労働省「令和2年市区町村別生命表」(2023年5月12日公表)の
# 公式Excelファイルを取得・整形し、data/life-expectancy-r2.json
# を生成する。
#
# 【取得元】
#   e-Stat「政府統計の総合窓口」のファイル提供(生命表 / 市区町村別
#   生命表 / 令和2年市区町村別生命表)。ファイル一括ダウンロード:
#     https://www.e-stat.go.jp/stat-search/file-download?statInfId=000040052725&fileKind=0
#   (ダウンロードファイル名: ckts-lifetable2020.xlsx)
#   元の公表ページは厚生労働省
#     https://www.mhlw.go.jp/toukei/saikin/hw/life/ckts20/index.html
#
# 【ファイル構造】
#   - 「目次」シート: 番号(=市区町村コードの数値表現。例: 麻生区は
#     14137)ごとに、都道府県・市区町村・区の対応表。
#   - 「生命表1〜7」シート: 単位ごとに完全生命表が縦に並ぶ。
#     各表の「男」「女」ブロックの 0歳行の 平均余命(ex) が平均寿命。
#
# 【対象範囲】
#   厚労省の対象は1,887市区町村(政令指定都市の区を含む)。ほかに
#   政令指定都市の市全体(20市)と東京都区部(13100)の表も含まれる。
#   本スクリプトでは東京都区部(集計行)を除外し、市全体は
#   isCityTotal=true として分けて収録する。ランキングの母数は
#   1,887市区町村とする。
#   なお、東日本大震災の避難指示区域等の9町村(楢葉町・富岡町・
#   川内村・大熊町・双葉町・浪江町・葛尾村・飯舘村・球磨村)は
#   厚労省の対象外のため、値を持たない。
#
# 【注意】
#   市区町村別生命表の全国値・都道府県値は、市区町村との比較の
#   ための「参考値」(都道府県別生命表の公表値とは算出方法が
#   異なる)。都道府県の収録値もこの参考値である。
#   値は公表ファイルの収録どおり小数第1位まで。
#
# 【使い方】
#   python3 scripts/build_life_expectancy.py [ローカルxlsxのパス]
#   引数を省略すると e-Stat からダウンロードする。
# ------------------------------------------------------------------
import json
import sys
import urllib.request
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parent.parent
DOWNLOAD_URL = (
    "https://www.e-stat.go.jp/stat-search/file-download"
    "?statInfId=000040052725&fileKind=0"
)
OUT_PATH = ROOT / "data" / "life-expectancy-r2.json"
CITIES_PATH = ROOT / "data" / "cities.json"


def load_workbook():
    if len(sys.argv) > 1:
        path = Path(sys.argv[1])
        print(f"ローカルファイルを使用: {path}")
        return openpyxl.load_workbook(path, read_only=True, data_only=True)
    print(f"ダウンロード中: {DOWNLOAD_URL}")
    req = urllib.request.Request(
        DOWNLOAD_URL, headers={"User-Agent": "Mozilla/5.0"}
    )
    with urllib.request.urlopen(req, timeout=300) as r:
        data = r.read()
    tmp = Path("/tmp/ckts-lifetable2020.xlsx")
    tmp.write_bytes(data)
    print(f"ダウンロード完了: {len(data)} bytes -> {tmp}")
    return openpyxl.load_workbook(tmp, read_only=True, data_only=True)


def main():
    wb = load_workbook()

    # サイト側の自治体名(コード→名前)。表示名はサイト表記にそろえる
    site_names = {}
    if CITIES_PATH.exists():
        for c in json.loads(CITIES_PATH.read_text(encoding="utf-8")):
            site_names[c["code"]] = c["name"]

    # --- 目次: 番号 -> (都道府県, 市区町村, 区)
    index = {}
    ws = wb["目次"]
    for row in ws.iter_rows(min_row=3, values_only=True):
        if row[3] is None:
            continue
        num = int(row[3])
        pref = (row[4] or "").strip()
        city = (row[5] or "").replace("　", " ").strip()
        ward = (row[6] or "").strip()
        index[num] = (pref, city, ward)

    # --- 生命表シート: 表番号 -> {male, female}(0歳の平均余命)
    values = {}
    for sheet in wb.sheetnames:
        if not sheet.startswith("生命表"):
            continue
        ws = wb[sheet]
        cur = None
        sex = None
        for row in ws.iter_rows(values_only=True):
            a = row[0]
            if isinstance(a, str) and a.startswith("表"):
                cur = int(a[1:])
                sex = None
                continue
            if a in ("男", "女"):
                sex = a
                continue
            if cur is not None and sex and (a == 0 or a == "0"):
                ex = row[6]
                if isinstance(ex, (int, float)):
                    key = "male" if sex == "男" else "female"
                    values.setdefault(cur, {})[key] = float(ex)
                sex = None  # 必要なのは0歳行だけ

    national = values.get(0)
    if not national:
        raise SystemExit("全国値が取得できませんでした")

    prefectures = []
    units = []
    for num, (pref, city, ward) in sorted(index.items()):
        if num == 0:
            continue
        v = values.get(num)
        if not v or "male" not in v or "female" not in v:
            continue  # 厚労省の対象外(9町村)は値を持たない
        if num % 1000 == 0:
            prefectures.append(
                {"pref": pref, "male": v["male"], "female": v["female"]}
            )
            continue
        if num == 13100:
            continue  # 東京都区部は集計行のため除外
        code = str(num).zfill(5)
        le_name = " ".join(x for x in [pref, city, ward] if x)
        name = site_names.get(code, le_name)
        # 政令指定都市の市全体は、配下の区の接頭辞になっている
        is_city_total = ward == "" and any(
            n[0] == pref and n[1] == city and n[2] != ""
            for n in index.values()
        )
        units.append(
            {
                "code": code,
                "name": name,
                "pref": pref,
                "male": v["male"],
                "female": v["female"],
                "isCityTotal": is_city_total,
            }
        )

    out = {
        "source": "厚生労働省「令和2年市区町村別生命表」",
        "publishedAt": "2023-05-12",
        "national": national,
        "prefectures": prefectures,
        "units": units,
    }
    OUT_PATH.write_text(
        json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8"
    )
    ranked = [u for u in units if not u["isCityTotal"]]
    totals = [u for u in units if u["isCityTotal"]]
    print(f"書き出し完了: {OUT_PATH}")
    print(f"  都道府県(参考値): {len(prefectures)}")
    print(f"  ランキング対象市区町村: {len(ranked)}")
    print(f"  政令市の市全体: {len(totals)}")
    top_m = max(ranked, key=lambda u: u["male"])
    top_f = max(ranked, key=lambda u: u["female"])
    print(f"  男性1位: {top_m['name']} {top_m['male']}")
    print(f"  女性1位: {top_f['name']} {top_f['female']}")


if __name__ == "__main__":
    main()
