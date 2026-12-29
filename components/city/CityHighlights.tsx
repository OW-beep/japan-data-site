import { getMunicipalities2025 } from "@/lib/city2025";

type Props = {
  city: {
    name: string;
    population: number;
    area?: number | null;
    populationDensity?: number | null;
    childPopulation?: number | null;
    birthRate?: number | null;
    agingRate?: number | null;
    financeIndex?: number | null;
  };

  ranking?: {
    national: {
      population: number;
      area: number;
      density: number;
      child: number;
      birthRate: number;
      agingRate: number;
      finance: number;
    };
  };
};

// 自治体平均は、CityFurusato の順位表と同じくモジュール読み込み時に
// 実データ(本サイト収録の自治体)から計算する。
// 母数は実データから動的に数える(双葉町追加後は1,741自治体)。
const MUNICIPALITIES = getMunicipalities2025();
const TOTAL_MUNICIPALITIES = MUNICIPALITIES.length;
const AVG_POPULATION = Math.round(
  MUNICIPALITIES.reduce((s, c) => s + c.population, 0) / TOTAL_MUNICIPALITIES
);
const AREA_LIST = MUNICIPALITIES.filter((c) => c.area != null);
const AVG_AREA =
  AREA_LIST.reduce((s, c) => s + (c.area ?? 0), 0) / AREA_LIST.length;
const DENSITY_LIST = MUNICIPALITIES.filter(
  (c) => c.area != null && c.area > 0
);
// 人口密度の「平均」は自治体ごとの密度(2025年人口÷面積)の単純平均。
// 全国人口÷全国面積(約330人/km²)とは別物であることを本文の注記で明示する(#14)。
const AVG_DENSITY =
  DENSITY_LIST.reduce((s, c) => s + c.population / (c.area as number), 0) /
  DENSITY_LIST.length;

// 自治体平均比を%表記にする。小さい割合が四捨五入で「約0%」にならないよう、
// 桁に応じて小数で表示する(例: 0.24% → 「約0.24%」)。
const formatPopPct = (ratio: number) => {
  const pct = ratio * 100;
  if (pct >= 10) return `約${Math.round(pct)}%`;
  if (pct >= 1) return `約${pct.toFixed(1)}%`;
  return `約${pct.toFixed(2)}%`;
};

export default function CityHighlights({
  city,
  ranking,
}: Props) {

  const comments: string[] = [];

  const rankText = (rank: number | undefined) =>
    rank && rank > 0 ? `第${rank}位` : "対象外";
  // 指標ごとの母数(データのある自治体数)。財政力指数は1,718団体、出生率は1,683自治体など
  const countOf = (key: "area" | "populationDensity" | "childPopulation" | "birthRate" | "agingRate" | "financeIndex") =>
    MUNICIPALITIES.filter((c) => c[key] != null).length;
  const rankWithTotal = (rank: number | undefined, of: number) =>
    rank && rank > 0 ? `全国${of.toLocaleString()}自治体中第${rank}位` : "対象外";

  comments.push(
    ranking && ranking.national.population > 0
      ? `${city.name}は本サイトが収録する全国${TOTAL_MUNICIPALITIES.toLocaleString()}自治体の中で人口${rankText(
          ranking?.national.population
        )}です。`
      : `${city.name}は政令指定都市の区のため、全国ランキングの対象外です(内訳として掲載しています)。`
  );

  // 人口規模の表現は自治体平均との比率で段階化する
  // (一律に「やや小さい」と書くと、平均の1割未満の自治体でも同じ文になっていた)
  const popRatio = AVG_POPULATION > 0 ? city.population / AVG_POPULATION : 0;

  if (popRatio >= 2) {

    comments.push(
      `人口は自治体平均の約${popRatio.toFixed(1)}倍と、大きく上回っています。`
    );

  } else if (popRatio >= 1.2) {

    comments.push(
      `人口は自治体平均の約${popRatio.toFixed(1)}倍と、自治体平均を上回っています。`
    );

  } else if (popRatio >= 0.8) {

    comments.push(
      "人口規模は自治体平均と同程度です。"
    );

  } else if (popRatio >= 0.3) {

    comments.push(
      `人口規模は自治体平均より小さい自治体です（自治体平均の${formatPopPct(popRatio)}）。`
    );

  } else {

    comments.push(
      `人口規模は自治体平均よりかなり小さい自治体です（自治体平均の${formatPopPct(popRatio)}）。`
    );

  }

  if (city.area != null) {

    comments.push(
      `面積は${city.area.toLocaleString("ja-JP")}㎢で、${rankWithTotal(ranking?.national.area, countOf("area"))}です。`
    );

    // 平均より大きい/小さいの二値では、平均のすぐ上でも数倍でも同じ文に
    // なるため、自治体平均との比率の帯で表現する
    const areaRatio = AVG_AREA > 0 ? city.area / AVG_AREA : 0;
    comments.push(
      areaRatio >= 2
        ? `面積は自治体平均の約${areaRatio.toFixed(1)}倍と、広い区域を持っています。`
        : areaRatio >= 1.2
          ? "面積は自治体平均より広い側にあります。"
          : areaRatio >= 0.8
            ? "面積は自治体平均と同程度です。"
            : areaRatio >= 0.3
              ? `面積は自治体平均よりコンパクトです（自治体平均の${formatPopPct(areaRatio)}）。`
              : `面積は自治体平均と比べてかなりコンパクトです（自治体平均の${formatPopPct(areaRatio)}）。`
    );

  }

  if (city.populationDensity != null) {

    comments.push(
      `人口密度は1㎢あたり${Math.round(city.populationDensity).toLocaleString("ja-JP")}人で、${rankWithTotal(ranking?.national.density, countOf("populationDensity"))}です。`
    );

    // 密度も二値判定にせず自治体平均との比率の帯で書く。
    // 「都市型」「ゆとりある住環境」のような、密度だけからは言えない
    // 性格付けはしない(区域全体の平均であり、場所ごとの体感とは異なる)
    const densityRatio =
      AVG_DENSITY > 0 ? city.populationDensity / AVG_DENSITY : 0;
    comments.push(
      densityRatio >= 2
        ? `人口密度は自治体平均の約${densityRatio.toFixed(1)}倍と、かなり密な側に入ります。`
        : densityRatio >= 1.2
          ? "人口密度は自治体平均を上回る側にあります。"
          : densityRatio >= 0.8
            ? "人口密度は自治体平均と同程度です。"
            : densityRatio >= 0.3
              ? `人口密度は自治体平均より控えめな側にあります（自治体平均の${formatPopPct(densityRatio)}）。`
              : `人口密度は自治体平均と比べてかなり控えめな側にあります（自治体平均の${formatPopPct(densityRatio)}）。`
    );

  }

  if (city.childPopulation != null) {

    const rate =
      city.population === 0
        ? 0
        : city.childPopulation / city.population * 100;

    comments.push(
      `子ども人口（人数）は${city.childPopulation.toLocaleString()}人（人口の約${rate.toFixed(
        1
      )}%）で、人数では${rankWithTotal(ranking?.national.child, countOf("childPopulation"))}です。`
    );

  }

  if (
    city.birthRate != null &&
    ranking?.national.birthRate
  ) {

    comments.push(
      `出生率は${city.birthRate.toFixed(2)}で、${rankWithTotal(ranking.national.birthRate, countOf("birthRate"))}です（2018〜2022年の5年計）。`
    );

  }

  if (
    city.agingRate != null &&
    ranking?.national.agingRate
  ) {

    comments.push(
      `高齢化率は${city.agingRate.toFixed(1)}%で、${rankWithTotal(ranking.national.agingRate, countOf("agingRate"))}です。`
    );

  }

  if (
    city.financeIndex != null &&
    ranking?.national.finance
  ) {

    comments.push(
      `財政力指数は${city.financeIndex.toFixed(
        2
      )}で、${rankWithTotal(ranking.national.finance, countOf("financeIndex"))}です。`
    );

    if (city.financeIndex >= 1.0) {

      comments.push(
        "財政力指数が1.00以上であり、地方交付税に依存せず自前の税収で行政運営できる財政力の高い自治体です。"
      );

    } else if (city.financeIndex >= 0.9) {

      comments.push(
        "全国でも上位クラスの財政基盤を持ち、安定した行政運営が期待できる自治体です。"
      );

    } else if (city.financeIndex >= 0.7) {

      comments.push(
        "比較的安定した財政基盤を持つ自治体です。"
      );

    } else if (city.financeIndex >= 0.5) {

      comments.push(
        "地方交付税に一定程度依存しながら行政運営を行っています。"
      );

    } else {

      comments.push(
        "地方交付税に支えられる構成で、財政の自立度は苦手分野・伸びしろとして読む指標です。"
      );

    }

  } else {

    comments.push(
      "財政力指数は公表対象外、または取得できない自治体です。"
    );

  }

  // 締めの文は全自治体共通の定型文にせず、その自治体で最も際立つ順位から作る。
  // 順位データがない場合(政令市の区など)は、締めの文自体を出さない。
  // 母数は指標ごとに違う(財政力指数は東京23区を除く1,718団体など)。
  // 全指標に自治体総数を使うと、財政力指数で「全国1,741自治体中」と誤る。
  const standoutCandidates: { label: string; rank?: number; of: number }[] = [
    { label: "人口", rank: ranking?.national.population, of: TOTAL_MUNICIPALITIES },
    { label: "面積", rank: ranking?.national.area, of: countOf("area") },
    { label: "人口密度", rank: ranking?.national.density, of: countOf("populationDensity") },
    { label: "子どもの人数", rank: ranking?.national.child, of: countOf("childPopulation") },
    { label: "出生率", rank: ranking?.national.birthRate, of: countOf("birthRate") },
    { label: "高齢化率", rank: ranking?.national.agingRate, of: countOf("agingRate") },
    { label: "財政力指数", rank: ranking?.national.finance, of: countOf("financeIndex") },
  ];
  // 締めは、分布の両端のどちらに最も寄っているかで選ぶ。順位の数字が
  // 最も小さい指標だけを見ると、面積909位・密度1,152位のような中位の順位を
  // 「最も際立った位置」と書いてしまうため(週次ファクトチェック第6週#24)。
  const standout = standoutCandidates
    .filter((c): c is { label: string; rank: number; of: number } => c.rank != null && c.rank > 0)
    .map((c) => ({ ...c, extremity: Math.min(c.rank, c.of - c.rank + 1) / c.of }))
    .sort((a, b) => a.extremity - b.extremity)[0];

  if (standout) {
    comments.push(
      standout.extremity <= 0.1
        ? `このページで取り上げた指標の中では、${standout.label}が全国${standout.of.toLocaleString()}自治体中第${standout.rank}位と、分布の端に寄った位置にあります。`
        : `このページで取り上げた指標は、いずれも分布の中ほどに位置します（最も端に寄っている${standout.label}でも全国${standout.of.toLocaleString()}自治体中第${standout.rank}位です）。順位は立ち位置を示す物差しとして読んでください。`
    );
  }

  // 平均の定義と基準年の注記(#14)
  comments.push(
    `※「自治体平均」は、収録する全国${TOTAL_MUNICIPALITIES.toLocaleString()}自治体の単純平均です。` +
      `人口密度の平均（1㎢あたり約${Math.round(AVG_DENSITY).toLocaleString("ja-JP")}人）は自治体ごとの密度の平均で、` +
      `全国人口を全国面積で割った値ではありません。人口・子ども人口・高齢化率は2025年国勢調査、` +
      `面積は国土地理院公表値、人口密度は2025年人口÷面積です。`
  );

  // 小規模自治体の出生率の不確実性(#25)
  if (city.population < 5000 && city.birthRate != null) {
    comments.push(
      "※人口が少ない自治体では、出生率・平均寿命などの値は少数の出生・死亡の増減で大きく振れやすく、順位も年ごとに動きやすい点にご注意ください。"
    );
  }

  return (
    <section
      style={{
        marginBottom: 50,
      }}
    >
      <h2
        style={{
          fontSize: 30,
          fontWeight: 800,
          marginBottom: 24,
        }}
      >
        {city.name}の特徴
      </h2>

      <div
        style={{
          background: "#fff",
          border: "1px solid #e5e7eb",
          borderRadius: 18,
          padding: 30,
        }}
      >
        {comments.map((text, i) => (
          <p
            key={i}
            style={{
              lineHeight: 2,
              marginBottom: 18,
              color: "#374151",
              fontSize: 18,
            }}
          >
            ✅ {text}
          </p>
        ))}
      </div>
    </section>
  );
}