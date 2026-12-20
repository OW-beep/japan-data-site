// scripts/build_public_data.py が実データから計算して生成する感度分析の結果。
// 手で編集しないこと。再計算は `python3 scripts/build_public_data.py`。
// 各構成指標の重みだけを2倍(他は1倍)にした順位と、等重みの順位との比較。
export type SensitivityScenario = {
  doubled: string;
  top10Overlap: number;
  spearman: number;
  medianRankMove: number;
  movedOver50: number;
  biggestMover: { name: string; from: number; to: number };
  newTop10: string[];
};
export type SensitivityResult = {
  key: string;
  label: string;
  n: number;
  baseTop10: string[];
  stableTop10: string[];
  scenarios: SensitivityScenario[];
};
export const SENSITIVITY: SensitivityResult[] = [
  {
    "key": "fiscal",
    "label": "財政健全度スコア",
    "n": 1552,
    "baseTop10": [
      "愛知県 飛島村",
      "新潟県 刈羽村",
      "長野県 軽井沢町",
      "福島県 広野町",
      "愛知県 豊田市",
      "山梨県 忍野村",
      "東京都 武蔵野市",
      "大阪府 田尻町",
      "三重県 川越町",
      "山梨県 山中湖村"
    ],
    "stableTop10": [
      "愛知県 飛島村",
      "新潟県 刈羽村",
      "長野県 軽井沢町",
      "福島県 広野町",
      "愛知県 豊田市",
      "山梨県 忍野村",
      "大阪府 田尻町"
    ],
    "scenarios": [
      {
        "doubled": "財政力指数",
        "top10Overlap": 8,
        "spearman": 0.986,
        "medianRankMove": 37.5,
        "movedOver50": 625,
        "biggestMover": {
          "name": "福島県 新地町",
          "from": 1515,
          "to": 1101
        },
        "newTop10": [
          "青森県 六ヶ所村",
          "愛知県 みよし市"
        ]
      },
      {
        "doubled": "経常収支比率",
        "top10Overlap": 9,
        "spearman": 0.953,
        "medianRankMove": 79.0,
        "movedOver50": 980,
        "biggestMover": {
          "name": "北海道 豊富町",
          "from": 760,
          "to": 210
        },
        "newTop10": [
          "福井県 高浜町"
        ]
      },
      {
        "doubled": "歳入に占める地方税の割合",
        "top10Overlap": 10,
        "spearman": 0.986,
        "medianRankMove": 38.0,
        "movedOver50": 625,
        "biggestMover": {
          "name": "三重県 名張市",
          "from": 1318,
          "to": 1028
        },
        "newTop10": []
      },
      {
        "doubled": "実質公債費比率",
        "top10Overlap": 8,
        "spearman": 0.982,
        "medianRankMove": 46.0,
        "movedOver50": 717,
        "biggestMover": {
          "name": "福岡県 芦屋町",
          "from": 1004,
          "to": 612
        },
        "newTop10": [
          "愛知県 刈谷市",
          "愛知県 大口町"
        ]
      }
    ]
  },
  {
    "key": "elderly",
    "label": "高齢者支援体制スコア",
    "n": 300,
    "baseTop10": [
      "群馬県 川場村",
      "愛媛県 松野町",
      "愛媛県 鬼北町",
      "北海道 増毛町",
      "山形県 戸沢村",
      "熊本県 美里町",
      "長野県 小海町",
      "島根県 飯南町",
      "熊本県 和水町",
      "宮城県 栗原市"
    ],
    "stableTop10": [
      "群馬県 川場村",
      "愛媛県 松野町",
      "愛媛県 鬼北町",
      "山形県 戸沢村",
      "熊本県 美里町"
    ],
    "scenarios": [
      {
        "doubled": "人口10万人あたり医師数",
        "top10Overlap": 8,
        "spearman": 0.951,
        "medianRankMove": 15.0,
        "movedOver50": 22,
        "biggestMover": {
          "name": "高知県 安芸市",
          "from": 142,
          "to": 35
        },
        "newTop10": [
          "福島県 国見町",
          "千葉県 長柄町"
        ]
      },
      {
        "doubled": "高齢者1,000人あたり老人ホーム数",
        "top10Overlap": 9,
        "spearman": 0.941,
        "medianRankMove": 14.0,
        "movedOver50": 33,
        "biggestMover": {
          "name": "長野県 飯綱町",
          "from": 103,
          "to": 199
        },
        "newTop10": [
          "北海道 比布町"
        ]
      },
      {
        "doubled": "単独世帯の割合",
        "top10Overlap": 6,
        "spearman": 0.919,
        "medianRankMove": 17.0,
        "movedOver50": 46,
        "biggestMover": {
          "name": "北海道 松前町",
          "from": 94,
          "to": 215
        },
        "newTop10": [
          "山形県 真室川町",
          "奈良県 高取町",
          "福島県 国見町",
          "奈良県 山添村"
        ]
      }
    ]
  },
  {
    "key": "youngFamily",
    "label": "子育て世代吸引力指数",
    "n": 1575,
    "baseTop10": [
      "東京都 墨田区",
      "東京都 中央区",
      "東京都 台東区",
      "東京都 千代田区",
      "東京都 品川区",
      "東京都 中野区",
      "東京都 目黒区",
      "東京都 渋谷区",
      "島根県 川本町",
      "山梨県 忍野村"
    ],
    "stableTop10": [
      "東京都 墨田区",
      "東京都 中央区",
      "東京都 台東区",
      "東京都 千代田区"
    ],
    "scenarios": [
      {
        "doubled": "子ども1,000人あたり保育施設数",
        "top10Overlap": 5,
        "spearman": 0.929,
        "medianRankMove": 99,
        "movedOver50": 1077,
        "biggestMover": {
          "name": "長野県 信濃町",
          "from": 1307,
          "to": 641
        },
        "newTop10": [
          "岩手県 西和賀町",
          "青森県 深浦町",
          "愛知県 設楽町",
          "高知県 仁淀川町",
          "高知県 大豊町"
        ]
      },
      {
        "doubled": "20代の純移動率",
        "top10Overlap": 8,
        "spearman": 0.975,
        "medianRankMove": 50,
        "movedOver50": 775,
        "biggestMover": {
          "name": "北海道 平取町",
          "from": 241,
          "to": 885
        },
        "newTop10": [
          "沖縄県 竹富町",
          "東京都 大田区"
        ]
      },
      {
        "doubled": "婚姻率",
        "top10Overlap": 9,
        "spearman": 0.949,
        "medianRankMove": 78,
        "movedOver50": 969,
        "biggestMover": {
          "name": "北海道 福島町",
          "from": 726,
          "to": 1311
        },
        "newTop10": [
          "東京都 港区"
        ]
      }
    ]
  },
  {
    "key": "living",
    "label": "生活基盤充実度指数",
    "n": 1058,
    "baseTop10": [
      "東京都 千代田区",
      "山形県 尾花沢市",
      "山梨県 大月市",
      "愛媛県 内子町",
      "東京都 中央区",
      "長野県 東御市",
      "長野県 中野市",
      "山形県 天童市",
      "東京都 渋谷区",
      "徳島県 三好市"
    ],
    "stableTop10": [
      "東京都 千代田区",
      "山形県 尾花沢市",
      "山梨県 大月市",
      "愛媛県 内子町"
    ],
    "scenarios": [
      {
        "doubled": "人口1,000人あたり小売店・飲食店数",
        "top10Overlap": 6,
        "spearman": 0.881,
        "medianRankMove": 82.0,
        "movedOver50": 688,
        "biggestMover": {
          "name": "三重県 尾鷲市",
          "from": 921,
          "to": 151
        },
        "newTop10": [
          "東京都 港区",
          "東京都 台東区",
          "長野県 軽井沢町",
          "和歌山県 新宮市"
        ]
      },
      {
        "doubled": "人口1万人あたり公民館数",
        "top10Overlap": 8,
        "spearman": 0.94,
        "medianRankMove": 53.0,
        "movedOver50": 544,
        "biggestMover": {
          "name": "和歌山県 白浜町",
          "from": 995,
          "to": 245
        },
        "newTop10": [
          "秋田県 潟上市",
          "奈良県 大淀町"
        ]
      },
      {
        "doubled": "空き家率",
        "top10Overlap": 9,
        "spearman": 0.78,
        "medianRankMove": 115.0,
        "movedOver50": 744,
        "biggestMover": {
          "name": "長野県 軽井沢町",
          "from": 138,
          "to": 1054
        },
        "newTop10": [
          "宮城県 大和町"
        ]
      }
    ]
  }
];
