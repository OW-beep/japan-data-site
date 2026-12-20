// scripts/backtest_scores.py が実データから計算して生成する事後検証の結果。
// 手で編集しないこと。再計算は `python3 scripts/backtest_scores.py`。
// スコアは lib/compositeScores.ts の再現(分母人口は2020年国勢調査、
// 構成指標は2022年度決算・2023年頃の値を含む)。結果指標は2020→2025年の
// 国勢調査実績。構成指標の測定時期と結果期間が一部重なるため、純粋な
// 予測検証ではなく事後確認である(詳細は app/methodology/page.tsx)。
export type BacktestQuintile = {
  label: string;
  n: number;
  popRateMedian: number;
  childRateMedian: number;
  grewShare: number;
};
export type BacktestResult = {
  key: string;
  label: string;
  n: number;
  quintiles: BacktestQuintile[];
  top100: { popRateMedian: number; childRateMedian: number; grewShare: number; names: string[] };
  all: { popRateMedian: number; childRateMedian: number; grewShare: number };
  spearmanPop: number;
  spearmanChild: number;
  singleLabel: string;
  singleSpearmanPop: number;
  singleSpearmanChild: number;
};
export const BACKTEST: BacktestResult[] = [
  {
    "key": "fiscal",
    "label": "財政健全度スコア",
    "n": 1552,
    "quintiles": [
      {
        "label": "上位20%まで",
        "n": 310,
        "popRateMedian": -1.66,
        "childRateMedian": -11.57,
        "grewShare": 26.5
      },
      {
        "label": "20〜40%",
        "n": 310,
        "popRateMedian": -4.2,
        "childRateMedian": -14.05,
        "grewShare": 9.4
      },
      {
        "label": "40〜60%",
        "n": 311,
        "popRateMedian": -6.88,
        "childRateMedian": -16.22,
        "grewShare": 5.1
      },
      {
        "label": "60〜80%",
        "n": 310,
        "popRateMedian": -8.92,
        "childRateMedian": -18.54,
        "grewShare": 2.9
      },
      {
        "label": "80〜100%",
        "n": 311,
        "popRateMedian": -10.15,
        "childRateMedian": -20.81,
        "grewShare": 2.3
      }
    ],
    "top100": {
      "popRateMedian": -1.36,
      "childRateMedian": -11.05,
      "grewShare": 23.0,
      "names": [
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
      ]
    },
    "all": {
      "popRateMedian": -6.6,
      "childRateMedian": -16.3,
      "grewShare": 9.2
    },
    "spearmanPop": 0.632,
    "spearmanChild": 0.42,
    "singleLabel": "財政力指数のみ",
    "singleSpearmanPop": 0.737,
    "singleSpearmanChild": 0.49
  },
  {
    "key": "youngFamily",
    "label": "子育て世代吸引力指数",
    "n": 1575,
    "quintiles": [
      {
        "label": "上位20%まで",
        "n": 315,
        "popRateMedian": -1.83,
        "childRateMedian": -10.97,
        "grewShare": 33.0
      },
      {
        "label": "20〜40%",
        "n": 315,
        "popRateMedian": -4.41,
        "childRateMedian": -13.79,
        "grewShare": 10.5
      },
      {
        "label": "40〜60%",
        "n": 315,
        "popRateMedian": -5.91,
        "childRateMedian": -16.34,
        "grewShare": 3.2
      },
      {
        "label": "60〜80%",
        "n": 315,
        "popRateMedian": -7.77,
        "childRateMedian": -18.06,
        "grewShare": 3.5
      },
      {
        "label": "80〜100%",
        "n": 315,
        "popRateMedian": -9.07,
        "childRateMedian": -20.81,
        "grewShare": 1.6
      }
    ],
    "top100": {
      "popRateMedian": 0.16,
      "childRateMedian": -8.94,
      "grewShare": 52.0,
      "names": [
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
      ]
    },
    "all": {
      "popRateMedian": -6.53,
      "childRateMedian": -16.2,
      "grewShare": 10.3
    },
    "spearmanPop": 0.386,
    "spearmanChild": 0.373,
    "singleLabel": "20代純移動率のみ",
    "singleSpearmanPop": 0.476,
    "singleSpearmanChild": 0.421
  },
  {
    "key": "living",
    "label": "生活基盤充実度指数",
    "n": 1058,
    "quintiles": [
      {
        "label": "上位20%まで",
        "n": 211,
        "popRateMedian": -6.86,
        "childRateMedian": -16.82,
        "grewShare": 11.4
      },
      {
        "label": "20〜40%",
        "n": 212,
        "popRateMedian": -4.51,
        "childRateMedian": -13.71,
        "grewShare": 13.7
      },
      {
        "label": "40〜60%",
        "n": 211,
        "popRateMedian": -3.22,
        "childRateMedian": -13.53,
        "grewShare": 17.5
      },
      {
        "label": "60〜80%",
        "n": 212,
        "popRateMedian": -3.15,
        "childRateMedian": -12.15,
        "grewShare": 13.7
      },
      {
        "label": "80〜100%",
        "n": 212,
        "popRateMedian": -5.54,
        "childRateMedian": -16.0,
        "grewShare": 9.0
      }
    ],
    "top100": {
      "popRateMedian": -7.84,
      "childRateMedian": -17.84,
      "grewShare": 14.0,
      "names": [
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
      ]
    },
    "all": {
      "popRateMedian": -4.62,
      "childRateMedian": -14.31,
      "grewShare": 13.0
    },
    "spearmanPop": -0.057,
    "spearmanChild": -0.019,
    "singleLabel": "人口1,000人あたり小売店・飲食店数のみ",
    "singleSpearmanPop": -0.566,
    "singleSpearmanChild": -0.439
  }
];
