/**
 * ランキングページ用「固有の解説」の設定(単一の情報源)。
 *
 * 新しいランキングに解説を足すには:
 *   1. ここに slug のエントリを追加する(rows は対象自治体すべての値を返す)
 *   2. そのページに <RankingCommentary slug="..." /> を1行置く
 *
 * rows は「ランキングのページと同じ式・同じ除外条件」で作ること
 * (上位100件などに切り詰めず、対象の全自治体を返す)。
 * reading(読み方・注意点)は手書きの文章。データから言い切れないことは断定しない。
 */
import { getMunicipalities } from "./municipalities";
import type { AnalysisRow, Direction } from "./rankingAnalysis";
import { getAccidentByCode, getAllAccidentRows } from "./trafficAccident";
import { getPopulationBasis } from "./population2025";
import { getAgeRows } from "./ageRates";
import { getMunicipalities2025 } from "./city2025";
import { EXTRA_COMMENTARY_A } from "./rankingCommentaryExtra";
import { EXTRA_COMMENTARY_B } from "./rankingCommentaryExtra2";
import { getMunicipalitiesPop, isShi } from "./cityPopulation";
import { isDesignatedCity } from "./designatedCities";
import { getFurusatoNozeiRanking } from "./furusatoNozei";
import { getCities } from "./getCities";
import {
  getLifeExpectancyPrefectures,
  getLifeExpectancyUnits,
} from "./lifeExpectancy";

export type CommentaryConfig = {
  metricName: string;
  unit: string;
  digits: number;
  direction: Direction;
  /** ランキングの対象範囲の説明(例:「人口10万人以上の自治体」) */
  scope?: string;
  rows: () => AnalysisRow[];
  /** ランキングの対象が「人口○人以上」のとき、その人口(人口規模別の区分名に反映する) */
  minPopulation?: number;
  /** 人口規模別・相関の分析を出さない(指標が人口そのものの場合など) */
  hideSizeAnalysis?: boolean;
  /** 都道府県単位のランキング(47行)。人口規模別・都道府県別・大都市の分析を出さず、「自治体」を「都道府県」と書く */
  level?: "prefecture";
  /** 追加の集計文(データから計算した事実) */
  facts?: (rows: AnalysisRow[]) => string[];
  /** 手書きの「読み方・注意点」 */
  reading: string[];
  /** 関連記事の slug(タイトルは lib/articles.ts から引く) */
  relatedArticles: string[];
  /** 関連ランキング */
  relatedRankings: { href: string; label: string }[];
};

type C = ReturnType<typeof getMunicipalities>[number];

function build(
  filter: (c: C) => boolean,
  value: (c: C) => number
): AnalysisRow[] {
  return getMunicipalities()
    .filter(filter)
    .map((c) => ({ name: c.name, population: c.population, value: value(c) }))
    .filter((r) => Number.isFinite(r.value));
}

/** 令和7年国勢調査にそろえた版(lib/city2025.ts)。ページ本体が2025基準のランキング用 */
function build25(filter: (c: C) => boolean, value: (c: C) => number): AnalysisRow[] {
  return getMunicipalities2025()
    .filter(filter)
    .map((c) => ({ name: c.name, population: c.population, value: value(c) }))
    .filter((r) => Number.isFinite(r.value));
}

const pct = (n: number, d: number) => (d > 0 ? (n / d) * 100 : 0);

const BASE_COMMENTARY: Record<string, CommentaryConfig> = {
  // 以下4つは、もともとランキングの説明文(meta description)の「1位は○○」用だったが、
  // 2026-12-06に reading・関連リンクまで足して、<RankingCommentary> でも使うようにした。
  churn: {
    metricName: "人口の入れ替わり率",
    unit: "%",
    digits: 1,
    direction: "high",
    scope: "人口1,000人以上の市区町村",
    minPopulation: 1_000,
    rows: () =>
      build(
        (c) => c.inMigrants != null && c.outMigrants != null && c.population >= 1000,
        (c) => (((c.inMigrants ?? 0) + (c.outMigrants ?? 0)) / c.population) * 100
      ),
    reading: [
      "入れ替わり率は「転入＋転出」を人口で割ったもので、人口が増えたか減ったか（社会増減）とは別の指標です。増えも減りもしないのに、人の出入りだけは多い街があります。",
      "大学や大規模な事業所、観光地などを抱える街では、単身者の移動が多く、入れ替わり率が高く出る傾向があります。逆に、出入りが少ないことは、そのまま「住み続けている人が多い」ことの表れでもあります。",
      "人口の小さい自治体では、数百人の移動でも率が大きく動きます。このランキングでは人口1,000人以上の市区町村に対象を絞っていますが、それでも小規模な自治体ほど年ごとの変動が大きい点には注意してください。",
      "転入・転出は住民基本台帳の届出ベースの数え方です。実際に引っ越しても届出の時期がずれると、別の年の移動として数えられることがあります。",
    ],
    relatedArticles: ["population-churn-analysis", "big-city-migration", "population-change-2025"],
    relatedRankings: [
      { href: "/ranking/decline", label: "社会増減率ランキング" },
      { href: "/ranking/natural-change", label: "自然増減率ランキング" },
      { href: "/ranking/population", label: "人口ランキング" },
    ],
  },
  "aging-gap": {
    metricName: "少子高齢化ギャップ",
    unit: "ポイント",
    digits: 1,
    direction: "high",
    rows: () =>
      build25(
        (c) => c.population > 0 && c.elderlyPopulation != null && c.childPopulation != null,
        (c) => (c.elderlyPopulation / c.population) * 100 - (c.childPopulation / c.population) * 100
      ),
    reading: [
      "少子高齢化ギャップは、高齢者（65歳以上）の割合から子ども（15歳未満）の割合を引いた「ポイント差」です。差が大きい街は、高齢化が進み、子どもの割合が小さい人口構造をしています。差そのものは街の評価ではなく、人口構造の現在地を示す物差しです。",
      "子どもの割合は、出生だけでなく、子育て世代が引っ越してくるか出ていくかでも動きます。同じ高齢化率でも、子育て世代の転入が多い街ではギャップが小さくなります。",
      "この差は、学校の規模、医療・介護の担い手、地域の行事の運営など、暮らしのさまざまな場面の前提になります。数字の大小だけでなく、自分の街の差がどのあたりにあるかを見るためのランキングです。",
    ],
    relatedArticles: ["aging-gap", "density-aging", "aging-top50"],
    relatedRankings: [
      { href: "/ranking/aging", label: "高齢化率ランキング" },
      { href: "/ranking/child", label: "子ども割合ランキング" },
      { href: "/ranking/birth-rate", label: "合計特殊出生率ランキング" },
    ],
  },
  "large-cities": {
    metricName: "人口",
    unit: "人",
    digits: 0,
    direction: "high",
    scope: "人口50万人以上の市区",
    hideSizeAnalysis: true,
    rows: () => build25((c) => c.population >= 500_000, (c) => c.population),
    reading: [
      "人口50万人以上の市区だけを並べたランキングです。政令指定都市は市全体の人口で数え、東京23区は区ごとに数えています（特別区はそれぞれ独立した地方公共団体のため）。",
      "この規模の都市は、大都市圏と県庁所在地クラスに集中します。人口の多さは、行政サービスの規模や商業の集積の前提になりますが、暮らしやすさそのものを示す数字ではありません。",
      "同じ大都市でも、人口が増えている街と減り始めた街があります。規模だけでなく、増減の向きとあわせて見るのがおすすめです。",
    ],
    relatedArticles: ["designated-cities-comparison", "million-cities", "city-population-tiers"],
    relatedRankings: [
      { href: "/ranking/mid-cities", label: "人口30万人以上の都市ランキング" },
      { href: "/ranking/population", label: "人口ランキング" },
      { href: "/ranking/smallest-cities", label: "人口が少ない市ランキング" },
    ],
  },
  "icy-road-accident": {
    metricName: "凍結・積雪路面の事故の割合",
    unit: "%",
    digits: 1,
    direction: "high",
    scope: "人身事故が50件以上の市区町村",
    rows: () => {
      const byCode = new Map(getMunicipalities().map((c) => [c.code, c]));
      return getAllAccidentRows()
        .filter((r) => r.accidents >= 50 && byCode.has(r.code))
        .map((r) => ({
          name: byCode.get(r.code)!.name,
          population: byCode.get(r.code)!.population,
          value: (r.icySnowAccidents / r.accidents) * 100,
        }));
    },
    reading: [
      "凍結・積雪路面の事故の割合は、その自治体で起きた人身事故のうち、路面が凍結・積雪の状態だった事故がどれだけを占めるかです。雪の多い地域で高く出るのは自然なことで、割合の高さだけで「危険な街」とは読めません。",
      "雪の少ない地域では、そもそも凍結・積雪の事故自体がほとんど起きません。分母の事故件数が少ないと割合が大きく振れるため、このランキングでは人身事故が50件以上の市区町村に対象を絞っています。",
      "事故は、起きた場所の自治体で数えます。幹線道路が通る自治体では、住民以外の車の事故も含まれます。冬タイヤの普及や除雪の体制など、地域ごとの前提も異なります。",
    ],
    relatedArticles: ["icy-road-accident-analysis", "fatal-accident-rate-analysis", "elderly-driver-accident-analysis"],
    relatedRankings: [
      { href: "/ranking/traffic-accident-city", label: "人口あたりの人身事故ランキング" },
      { href: "/ranking/traffic-accident-rate", label: "交通事故率ランキング(都道府県)" },
    ],
  },

  "traffic-accident-city": {
    metricName: "人口あたりの人身事故件数",
    unit: "件/1万人",
    digits: 1,
    direction: "high",
    scope: "人口1万人以上の市区町村",
    minPopulation: 10_000,
    rows: () => {
      const cities = getMunicipalities();
      const basis = getPopulationBasis(cities.map((c) => c.code));
      return cities
        .map((c) => ({
          name: c.name,
          population: basis.population(c.code, c.population),
          code: c.code,
        }))
        .filter((c) => c.population >= 10_000)
        .map((c) => ({
          name: c.name,
          population: c.population,
          value: (getAccidentByCode(c.code).accidents / c.population) * 10_000,
        }));
    },
    reading: [
      "人身事故は、死者または負傷者が出た事故です。物だけが壊れた物損事故は含まれません。",
      "事故は発生した場所の自治体で数えます。国道や高速道路が通る自治体では、住民以外の車の事故も含まれるため、人口の割に件数が多くなることがあります。",
      "東京都心の千代田区・中央区・港区などは、昼間に通勤・通学で多くの人と車が集まります。夜間に住んでいる人口で割るため、値が大きく出る傾向があります。",
      getPopulationBasis(getMunicipalities().map((c) => c.code)).yearNote,
      "人口の少ない自治体では、事故が数件増減するだけで値が大きく動きます。順位の小さな差を、安全性の優劣と受け取らないようにしてください。",
    ],
    relatedArticles: [
      "dusk-accident-analysis",
      "pedestrian-accident-age-analysis",
      "pedestrian-accident-municipal-analysis",
      "accident-daytime-population",
      "fatal-accident-rate-analysis",
      "bicycle-accident-analysis",
      "elderly-driver-accident-analysis",
      "icy-road-accident-analysis",
      "traffic-accident-analysis",
      "aging-top50",
    ],
    relatedRankings: [
      { href: "/ranking/traffic-accident-rate", label: "都道府県別 交通事故ランキング" },
      { href: "/ranking/icy-road-accident", label: "凍結・積雪路面の事故ランキング" },
      { href: "/ranking/density", label: "人口密度ランキング" },
    ],
  },

  population: {
    metricName: "人口",
    unit: "人",
    digits: 0,
    direction: "high",
    hideSizeAnalysis: true,
    // 人口そのものを並べるランキングなので、令和7年国勢調査が揃っていればそちらを使う
    // (ページ本体 /ranking/population と同じ基準にそろえる)
    rows: () => {
      const cities = getMunicipalities();
      const basis = getPopulationBasis(cities.map((c) => c.code));
      return cities.map((c) => {
        const pop = basis.population(c.code, c.population);
        return { name: c.name, population: pop, value: pop };
      });
    },
    facts: (rows) => {
      const total = rows.reduce((s, r) => s + r.value, 0);
      const sorted = [...rows].sort((a, b) => b.value - a.value);
      const top10 = sorted.slice(0, 10).reduce((s, r) => s + r.value, 0);
      const big = rows.filter((r) => r.value >= 100_000);
      const bigSum = big.reduce((s, r) => s + r.value, 0);
      const small = rows.filter((r) => r.value < 10_000);
      const smallSum = small.reduce((s, r) => s + r.value, 0);
      return [
        `人口の多い上位10自治体だけで、対象全体の人口の約${pct(top10, total).toFixed(0)}%を占めています。`,
        `人口10万人以上の自治体は${big.length.toLocaleString()}で、全体の人口の約${pct(bigSum, total).toFixed(0)}%が暮らしています。`,
        `一方、人口1万人未満の自治体は${small.length.toLocaleString()}あり、合わせても全体の約${pct(smallSum, total).toFixed(1)}%にとどまります。`,
      ];
    },
    reading: [
      "人口は国勢調査に基づく数字で、役所に届け出た住民票ベースの人口とは一致しません。調査時点の居住実態を反映しています。",
      "東京都の特別区は独立した自治体として個別に順位がつきます。政令指定都市の区は市の内訳として扱われ、区ごとの順位には含まれません。",
      "人口の順位は、合併の有無や市域の広さにも影響されます。市域が広い自治体は、人口が多く見えやすくなります。",
      "人口の規模だけでなく、増減や年齢構成を合わせて見ると、自治体の姿がよく分かります。",
    ],
    relatedArticles: [
      "population-change-2025",
      "million-cities-population-change",
      "city-population-tiers",
      "million-cities",
      "near-million-cities",
      "designated-cities-comparison",
      "population-top50",
      "population-about",
    ],
    relatedRankings: [
      { href: "/ranking/large-cities", label: "人口50万人以上の都市ランキング" },
      { href: "/ranking/mid-cities", label: "人口30万人以上の都市ランキング" },
      { href: "/ranking/smallest-cities", label: "人口が少ない市ランキング" },
      { href: "/ranking/decrease", label: "人口が少ない自治体ランキング" },
      { href: "/ranking/decline", label: "社会増減率ランキング" },
    ],
  },

  aging: {
    metricName: "高齢化率",
    unit: "%",
    digits: 1,
    direction: "high",
    rows: () =>
      getAgeRows().rows.map((r) => ({ name: r.name, population: r.pop, value: r.elderlyRate })),
    reading: [
      "高齢化率は、総人口に占める65歳以上人口の割合です。令和7年国勢調査(確定値)に基づきます。",
      "高齢化率が高いのは、高齢者が増えたからだけではありません。若い世代の進学・就職による転出や出生数の減少で、分母となる人口が小さくなることも大きく影響します。",
      "人口の少ない自治体では、数十人の増減でも割合が動きます。順位の小さな差に、大きな意味を持たせすぎないことが大切です。",
      "率が低い大都市でも、高齢者の人数そのものは多くなります。介護・医療の需要は、率と人数の両方で見る必要があります。",
    ],
    relatedArticles: [
      "elderly-population-change-2025",
      "aging-top50",
      "aging-gap",
      "density-aging",
      "aging-finance",
      "welfare-aging",
      "household-aging-ushape",
    ],
    relatedRankings: [
      { href: "/ranking/aging-gap", label: "少子高齢化ギャップランキング" },
      { href: "/ranking/child", label: "子ども人口割合ランキング" },
      { href: "/ranking/elderly-home", label: "老人ホーム数ランキング" },
    ],
  },

  density: {
    metricName: "人口密度",
    unit: "人/km²",
    digits: 0,
    direction: "high",
    rows: () =>
      build25(
        (c) => c.populationDensity != null,
        (c) => c.populationDensity ?? 0
      ),
    facts: (rows) => {
      const k = rows.filter((r) => r.value < 100).length;
      const k1 = rows.filter((r) => r.value >= 1000).length;
      return [
        `1km²あたり100人に満たない自治体は${k.toLocaleString()}自治体で、対象の約${((k / rows.length) * 100).toFixed(1)}%です。`,
        `1km²あたり1,000人以上の自治体は${k1.toLocaleString()}自治体で、対象の約${((k1 / rows.length) * 100).toFixed(1)}%です。`,
      ];
    },
    reading: [
      "人口密度は、人口を総面積で割った値です。可住地(住める土地)ではなく、山林や湖沼を含む総面積が基準です。",
      "市域に山地や農地が広く含まれる市は、市街地の実感より低い数値になります。市街地の密度を見たいときは、可住地人口密度のほうが実態に近くなります。",
      "東京都の特別区は1区ずつ集計されるため、市域が狭い区が上位に並びます。",
      "このページの後半には、人口密度が低い順の下位50自治体も載せています。人口の少なさと人口密度の低さは別の指標で、面積が小さければ、人口が少なくても密度は低くなりません。",
      "人口密度が高い=暮らしやすい、という意味ではありません。住宅事情や通勤混雑などの面も、別途確認が必要です。",
    ],
    relatedArticles: [
      "density-analysis",
      "density-aging",
      "density-finance",
      "habitable-density",
      "area-analysis",
    ],
    relatedRankings: [
      { href: "/ranking/habitable-density", label: "可住地人口密度ランキング" },
      { href: "/ranking/decrease", label: "人口が少ない自治体ランキング" },
      { href: "/ranking/area", label: "面積ランキング" },
    ],
  },

  library: {
    metricName: "図書館1館あたり人口",
    unit: "人/館",
    digits: 0,
    direction: "low",
    scope: "人口10万人以上で図書館が1館以上ある自治体",
    rows: () =>
      build(
        (c) => c.libraryCount != null && c.libraryCount > 0 && c.population >= 100_000,
        (c) => c.population / (c.libraryCount ?? 1)
      ),
    reading: [
      "数値が小さいほど、人口に対して図書館の数が多く、アクセスしやすい目安になります。",
      "図書館の数だけの指標です。蔵書数、開館時間、貸出実績、司書の配置など、サービスの質は含まれていません。",
      "分館や分室の数え方は、自治体によって異なる可能性があります。館数の多さが、そのままサービスの充実を示すとは限りません。",
      "市域が広い自治体では、館数が多くても、住んでいる場所によっては図書館が遠いことがあります。",
    ],
    relatedArticles: ["library-child-ratio-analysis", "child-top50"],
    relatedRankings: [
      { href: "/ranking/child", label: "子ども人口割合ランキング" },
      { href: "/ranking/education-expense", label: "教育費ランキング" },
      { href: "/ranking/community-center", label: "公民館数ランキング" },
    ],
  },

  "birth-rate": {
    metricName: "合計特殊出生率",
    unit: "",
    digits: 2,
    direction: "high",
    rows: () =>
      build(
        (c) => c.birthRate != null && c.birthRate > 0,
        (c) => c.birthRate ?? 0
      ),
    reading: [
      "合計特殊出生率は、1人の女性が生涯に産むと仮定した場合の子どもの数の目安です。",
      "小規模な自治体では、出生数が数人変わるだけで値が大きく動きます。一時点の順位だけで、子育て環境の優劣を判断することは避けてください。",
      "出生率が高い自治体が、必ずしも子どもの人数が多い自治体とは限りません。人口が少なければ、出生数そのものは小さくなります。",
      "出生率は、結婚のしやすさ、住宅事情、保育環境、就業など、多くの要因の結果として表れます。",
    ],
    relatedArticles: [
      "birth-rate",
      "marriage-birthrate-analysis",
      "daycare-birthrate-analysis",
      "child-top50",
    ],
    relatedRankings: [
      { href: "/ranking/marriage-rate", label: "婚姻率ランキング" },
      { href: "/ranking/natural-change", label: "自然増減率ランキング" },
      { href: "/ranking/child", label: "子ども人口割合ランキング" },
    ],
  },

  "habitable-density": {
    metricName: "可住地人口密度",
    unit: "人/km²",
    digits: 0,
    direction: "high",
    rows: () =>
      build25(
        (c) => c.habitableArea != null && c.habitableArea > 0 && c.population > 0,
        (c) => c.population / ((c.habitableArea ?? 1) / 100)
      ),
    reading: [
      "可住地面積は、総面積から林野や湖沼などを除いた面積です。可住地人口密度は、人が実際に住める土地にどれだけの人が暮らしているかを表します。",
      "総面積で測る人口密度より、市街地の込み具合に近い数値になります。山地の多い自治体ほど、二つの数値の差が大きくなります。",
      "可住地面積には農地も含まれるため、市街地だけの密度ではありません。",
    ],
    relatedArticles: ["habitable-density", "density-analysis", "density-aging"],
    relatedRankings: [
      { href: "/ranking/density", label: "人口密度ランキング(低い順も掲載)" },
    ],
  },

  "school-crowding": {
    metricName: "小学校1校あたり子ども人口",
    unit: "人/校",
    digits: 0,
    direction: "high",
    rows: () =>
      build25(
        (c) =>
          c.elementarySchoolCount != null &&
          c.elementarySchoolCount > 0 &&
          c.childPopulation != null,
        (c) => c.childPopulation / (c.elementarySchoolCount ?? 1)
      ),
    reading: [
      "0〜14歳の人口を小学校の数で割った値で、学校の規模の目安です。小学生の人数そのものではありません。",
      "数値が大きいほど、1校あたりの子どもが多く、大規模校になりやすいといえます。逆に小さいほど、小規模な学校が多いことを示します。",
      "校舎の広さ、学級数、通学区域の設定などは含まれていません。数値が大きくても、実際の混雑は学校ごとに異なります。",
    ],
    relatedArticles: ["school-crowding", "child-top50", "child-finance"],
    relatedRankings: [
      { href: "/ranking/child", label: "子ども人口割合ランキング" },
      { href: "/ranking/daycare", label: "保育施設ランキング" },
    ],
  },

  daycare: {
    metricName: "保育施設1つあたり子ども人口",
    unit: "人/施設",
    digits: 0,
    direction: "low",
    scope: "子ども人口500人以上で保育施設が1つ以上ある自治体",
    rows: () =>
      build25(
        (c) => c.daycareCount != null && c.daycareCount > 0 && c.childPopulation >= 500,
        (c) => c.childPopulation / (c.daycareCount ?? 1)
      ),
    reading: [
      "数値が小さいほど、子どもの数に対して保育施設の数に余裕がある目安です。",
      "施設数だけの指標です。定員、実際の入所状況、待機児童の有無、施設の規模は含まれていません。",
      "子どもの数が少ない自治体では、施設が1つ増減するだけで値が大きく変わります。",
      "実際に入所できるかどうかは、自治体の公表する待機児童数や入所の申込状況で確認してください。",
    ],
    relatedArticles: ["daycare-access", "daycare-birthrate-analysis"],
    relatedRankings: [
      { href: "/ranking/child", label: "子ども人口割合ランキング" },
      { href: "/ranking/birth-rate", label: "出生率ランキング" },
    ],
  },

  "marriage-rate": {
    metricName: "婚姻率(人口1,000人あたり)",
    unit: "件/千人",
    digits: 2,
    direction: "high",
    scope: "人口3,000人以上の自治体",
    minPopulation: 3_000,
    rows: () =>
      build25(
        (c) => c.marriages != null && !Number.isNaN(c.marriages) && c.population >= 3000,
        (c) => ((c.marriages ?? 0) / c.population) * 1000
      ),
    reading: [
      "人口1,000人あたりの年間婚姻件数です。人口3,000人未満の自治体は、数値が不安定になるため対象外としています。",
      "婚姻届は、住所地以外の市区町村でも提出できます。そのため、観光地や、届出に人気のある自治体で高く出ることがあります。",
      "婚姻率は、その自治体に住む人の結婚のしやすさだけを表すものではありません。年齢構成(結婚する年代の人口の多さ)にも左右されます。",
    ],
    relatedArticles: [
      "marriage-rate-analysis",
      "marriage-birthrate-analysis",
      "divorce-rate-analysis",
    ],
    relatedRankings: [
      { href: "/ranking/divorce-rate", label: "離婚率ランキング" },
      { href: "/ranking/birth-rate", label: "出生率ランキング" },
    ],
  },

  "vacant-house": {
    metricName: "空き家率",
    unit: "%",
    digits: 1,
    direction: "high",
    scope: "市・区および人口1万5千人以上の町村",
    rows: () =>
      build(
        (c) =>
          c.vacantHouseCount != null &&
          c.totalHousingCount != null &&
          c.totalHousingCount > 0,
        (c) => ((c.vacantHouseCount ?? 0) / (c.totalHousingCount ?? 1)) * 100
      ),
    reading: [
      "空き家率は、総住宅数に占める空き家の割合です。令和5年住宅・土地統計調査に基づく推計値です。",
      "空き家には、賃貸や売却のために空いている住宅、別荘などの二次的住宅も含まれます。空き家率が高い=放置された空き家が多い、とは限りません。",
      "この調査は抽出調査のため、数値には誤差があります。人口の少ない町村は調査の対象外です。",
    ],
    relatedArticles: [
      "vacant-house-analysis",
      "vacant-house-furusato-nozei-analysis",
      "real-estate-single-household-analysis",
    ],
    relatedRankings: [
      { href: "/ranking/real-estate-price", label: "不動産価格ランキング" },
      { href: "/ranking/household", label: "単独世帯割合ランキング" },
    ],
  },

  child: {
    metricName: "子ども人口割合",
    unit: "%",
    digits: 1,
    direction: "high",
    rows: () =>
      getAgeRows().rows.map((r) => ({ name: r.name, population: r.pop, value: r.childRate })),
    reading: [
      "総人口に占める15歳未満(0〜14歳)人口の割合です。令和7年国勢調査(確定値)に基づきます。",
      "子どもの割合が高い理由は、出生が多いことと、子育て世帯が転入していることの両方があり得ます。数字だけでは、どちらが主因かは分かりません。",
      "人口の少ない自治体では、少数の世帯の動きでも割合が変わります。",
    ],
    relatedArticles: [
      "child-population-change-2025",
      "child-top50",
      "youngest-municipalities",
      "child-finance",
      "migration-child",
      "aging-gap",
    ],
    relatedRankings: [
      { href: "/ranking/aging", label: "高齢化率ランキング" },
      { href: "/ranking/aging-gap", label: "少子高齢化ギャップランキング" },
      { href: "/ranking/birth-rate", label: "出生率ランキング" },
    ],
  },

  "mid-cities": {
    metricName: "人口",
    unit: "人",
    digits: 0,
    direction: "high",
    scope: "人口30万人以上の市",
    hideSizeAnalysis: true,
    rows: () => {
      const { rows } = getMunicipalitiesPop();
      return rows
        .filter((c) => isShi(c.name) && c.population >= 300_000)
        .map((c) => ({ name: c.name, population: c.population, value: c.population }));
    },
    facts: (rows) => {
      const designated = rows.filter((r) => isDesignatedCity(r.name)).length;
      return [
        `対象の${rows.length}市のうち、政令指定都市は${designated}市です。残りは、中核市クラスの市や、県庁所在地、首都圏・大都市圏のベッドタウンが中心です。`,
      ];
    },
    reading: [
      "人口30万人以上の市だけを並べたランキングです。30万人という区切りは、中核市の指定要件（人口20万人以上）を上回る規模の目安として使われることが多い水準で、29万人の市との間に本質的な差があるわけではありません。",
      "この規模の市は、県庁所在地や大都市のベッドタウンが中心です。人口の多さは行政サービスや商業の規模の前提になりますが、暮らしやすさそのものを示す数字ではありません。",
      "同じ30万人台でも、人口が増えている市と減り始めた市があります。このページでは前回調査との増減もあわせて確認できます。",
    ],
    relatedArticles: ["designated-cities-comparison", "city-population-tiers", "near-million-cities"],
    relatedRankings: [
      { href: "/ranking/large-cities", label: "人口50万人以上の都市ランキング" },
      { href: "/ranking/population", label: "人口ランキング" },
      { href: "/ranking/smallest-cities", label: "人口が少ない市ランキング" },
    ],
  },

  "smallest-cities": {
    metricName: "人口",
    unit: "人",
    digits: 0,
    direction: "low",
    scope: "全国の市（町村・特別区を除く）",
    hideSizeAnalysis: true,
    // ページ本体(/ranking/smallest-cities)と同じ基準: 令和7年国勢調査の人口で「市」だけを対象にする
    rows: () => {
      const { rows } = getMunicipalitiesPop();
      return rows
        .filter((c) => isShi(c.name))
        .map((c) => ({ name: c.name, population: c.population, value: c.population }));
    },
    facts: (rows) => {
      const under50k = rows.filter((r) => r.value < 50_000);
      const under10k = rows.filter((r) => r.value < 10_000);
      const total = rows.reduce((s, r) => s + r.value, 0);
      const smallest50 = [...rows].sort((a, b) => a.value - b.value).slice(0, 50);
      const smallest50Sum = smallest50.reduce((s, r) => s + r.value, 0);
      return [
        `人口5万人未満の市は${under50k.length}市で、全${rows.length}市の約${pct(under50k.length, rows.length).toFixed(0)}%を占めます。人口1万人未満の市も${under10k.length}市あります。`,
        `人口が少ない下位50市の人口を合計しても約${Math.round(smallest50Sum / 10_000)}万人で、全市の人口の約${pct(smallest50Sum, total).toFixed(1)}%にとどまります。人口は大きな市に集まっていることが、少ない側からも見えてきます。`,
      ];
    },
    reading: [
      "市の要件は地方自治法で「人口5万人以上」とされていますが、合併の特例などで生まれた市もあり、実際には5万人に満たない市が約4割あります。「市」という区分と、実際の人口規模は一致しません。",
      "人口が少ない市には、北海道の旧産炭地のように、かつて産業で栄えた後に人口が減った市や、離島・山間部の市が並びます。ただし、人口の少なさは、その市の暮らしやすさや財政の評価ではありません。住民と行政の距離が近いという面もあります。",
      "このランキングは「市」だけが対象です。町村まで含めると、人口がより少ない自治体が多数あります。全自治体での順位は、人口が少ない自治体ランキングで確認できます。",
      "人口は国勢調査に基づく数字で、住民票ベースの人口とは一致しません。順位は調査時点の居住実態を反映しています。",
    ],
    relatedArticles: ["city-town-village-population", "city-population-tiers", "population-change-2025"],
    relatedRankings: [
      { href: "/ranking/decrease", label: "人口が少ない自治体ランキング" },
      { href: "/ranking/population", label: "人口ランキング" },
      { href: "/ranking/mid-cities", label: "人口30万人以上の都市ランキング" },
      { href: "/ranking/large-cities", label: "人口50万人以上の都市ランキング" },
    ],
  },

  "furusato-nozei": {
    metricName: "ふるさと納税受入額",
    unit: "億円",
    digits: 1,
    direction: "high",
    rows: () =>
      getFurusatoNozeiRanking()
        .filter((c) => c.population != null && c.population > 0)
        .map((c) => ({
          name: c.name,
          population: c.population ?? 0,
          value: c.amountYen / 100_000_000,
        })),
    facts: (rows) => {
      const total = rows.reduce((s, r) => s + r.value, 0);
      const over100 = rows.filter((r) => r.value >= 100).length;
      return [
        `対象自治体の受入額を合計すると、約${Math.round(total).toLocaleString()}億円（約${(total / 10000).toFixed(2)}兆円）です。`,
        `受入額が100億円以上の自治体は${over100}つで、寄附は一部の自治体に集まる傾向があります。`,
      ];
    },
    reading: [
      "受入額は、その自治体が受け取った寄附の総額です。住民の豊かさや財政の健全さとは別の数字で、返礼品の顔ぶれや、ポータルサイトでの紹介のされ方に大きく左右されます。",
      "総額と、人口1人あたりで見た順位では、顔ぶれがまったく変わります。総額では大規模な自治体が目立ち、1人あたりでは小さな自治体が上位に来ます。このページには1人あたりのランキングも掲載しています。",
      "受入額には、返礼品の調達や発送などの経費が含まれています。受入額がそのまま自治体の自由に使える収入になるわけではありません。",
      "数値は令和7年度の決算見込み（総務省「ふるさと納税に関する現況調査結果」）です。返礼品の見直しや制度の変更で、年度ごとに順位は動きます。",
    ],
    relatedArticles: ["furusato-nozei-2026-guide", "furusato-nozei-analysis", "furusato-nozei-concentration"],
    relatedRankings: [
      { href: "/ranking/finance", label: "財政力指数ランキング" },
      { href: "/ranking/tax-ratio", label: "地方税割合ランキング" },
      { href: "/ranking/fiscal-health-composite", label: "財政健全度ランキング" },
    ],
  },

  // 平均寿命(令和2年市区町村別生命表)。rows はページ本体と同じ
  // 「厚労省の対象1,887市区町村(政令市の区を含む)」を母数にする。
  // 人口はサイト側データ(市区町村コード)から引く。
  "life-expectancy": {
    metricName: "平均寿命(女性)",
    unit: "歳",
    digits: 1,
    direction: "high",
    scope: "全国1,887市区町村(政令指定都市の区を含む)",
    rows: () => {
      const popByCode = new Map(
        getCities().map((c) => [c.code, c.population])
      );
      return getLifeExpectancyUnits()
        .filter((u) => popByCode.has(u.code))
        .map((u) => ({
          name: u.name,
          population: popByCode.get(u.code) ?? 0,
          value: u.female,
        }));
    },
    facts: () => {
      const units = getLifeExpectancyUnits();
      const gaps = units
        .map((u) => ({ name: u.name, gap: u.female - u.male }))
        .sort((a, b) => b.gap - a.gap);
      const topGap = gaps[0];
      const smallGap = gaps[gaps.length - 1];
      const prefs = getLifeExpectancyPrefectures();
      const topPref = [...prefs].sort((a, b) => b.female - a.female)[0];
      return [
        `女性・男性の両方で全国1位なのは神奈川県川崎市麻生区(女性${units.reduce((a, b) => (b.female > a.female ? b : a)).female.toFixed(1)}歳、男性${units.reduce((a, b) => (b.male > a.male ? b : a)).male.toFixed(1)}歳)です。`,
        `女性と男性の平均寿命の差が最も大きいのは${topGap.name}の${topGap.gap.toFixed(1)}年、最も小さいのは${smallGap.name}の${smallGap.gap.toFixed(1)}年です。全国値(参考値)の差は6.1年です。`,
        `都道府県別の参考値では、女性は${topPref.pref}が${topPref.female.toFixed(1)}歳で最も長くなっています。`,
      ];
    },
    reading: [
      "平均寿命は「0歳の平均余命」で、その自治体で生まれた人が平均して何歳まで生きるかを、令和元年〜3年の死亡状況から計算した統計値です。個人の寿命を示す数字ではありません。",
      "人口の少ない自治体では死亡数の偶然の変動が大きくなるため、厚生労働省はベイズ推定という方法で値を安定させて算出しています。それでも、上位・下位の極端な順位は1回限りの変動を含んでいる可能性があり、割り引いて読むのが安全です。",
      "政令指定都市の「区」も1つの単位として公表されているため、市全体ではなく区が上位に並ぶことがあります。神奈川県川崎市麻生区や横浜市青葉区のように、住宅地として発展した区が上位の中心です。",
      "この統計は国勢調査に合わせて5年に1度作られます。都道府県・全国の値は市区町村と比較するための「参考値」で、都道府県別生命表の公表値とは算出方法が異なります。",
    ],
    relatedArticles: [
      "aging-doctors-mismatch-analysis",
      "doctors-analysis",
      "elderly-home-analysis",
      "elderly-support-composite",
    ],
    relatedRankings: [
      { href: "/ranking/doctors", label: "医師数ランキング" },
      { href: "/ranking/aging", label: "高齢化率ランキング" },
      { href: "/ranking/elderly-home", label: "高齢者施設数ランキング" },
    ],
  },

  "life-expectancy-male": {
    metricName: "平均寿命(男性)",
    unit: "歳",
    digits: 1,
    direction: "high",
    scope: "全国1,887市区町村(政令指定都市の区を含む)",
    rows: () => {
      const popByCode = new Map(
        getCities().map((c) => [c.code, c.population])
      );
      return getLifeExpectancyUnits()
        .filter((u) => popByCode.has(u.code))
        .map((u) => ({
          name: u.name,
          population: popByCode.get(u.code) ?? 0,
          value: u.male,
        }));
    },
    facts: () => {
      const units = getLifeExpectancyUnits();
      const top = units.reduce((a, b) => (b.male > a.male ? b : a));
      const second = [...units].sort((a, b) => b.male - a.male)[1];
      const prefs = getLifeExpectancyPrefectures();
      const topPref = [...prefs].sort((a, b) => b.male - a.male)[0];
      return [
        `男性の全国1位は${top.name}の${top.male.toFixed(1)}歳で、2位は${second.name}の${second.male.toFixed(1)}歳です。`,
        `都道府県別の参考値では、男性は${topPref.pref}が${topPref.male.toFixed(1)}歳で最も長くなっています。`,
      ];
    },
    reading: [
      "男性の平均寿命は女性より全国的に短く、参考値の全国値は男性81.5歳・女性87.6歳で、差は6.1年あります。市区町村別に見ても、女性の値を男性が上回る自治体はありません。",
      "上位には首都圏の住宅地の区や、長野県の町村など、性別を問わず上位に来る顔ぶれが並びます。生活習慣や医療へのアクセスなど複数の要因が重なった結果であり、この数字だけで理由を特定することはできません。",
      "人口の少ない自治体では死亡数の偶然の変動が大きくなるため、厚生労働省はベイズ推定という方法で値を安定させて算出しています。極端な順位は割り引いて読むのが安全です。",
      "この統計は国勢調査に合わせて5年に1度作られます。都道府県・全国の値は市区町村と比較するための「参考値」で、都道府県別生命表の公表値とは算出方法が異なります。",
    ],
    relatedArticles: [
      "aging-doctors-mismatch-analysis",
      "doctors-analysis",
      "elderly-home-analysis",
      "elderly-support-composite",
    ],
    relatedRankings: [
      { href: "/ranking/doctors", label: "医師数ランキング" },
      { href: "/ranking/aging", label: "高齢化率ランキング" },
      { href: "/ranking/elderly-home", label: "高齢者施設数ランキング" },
    ],
  },
};

/**
 * 全ランキングの解説設定。追加分(rankingCommentaryExtra*.ts)は、ここで合流させる。
 * 同じ slug が両方にある場合は、上の BASE_COMMENTARY を優先する(既存の設定を壊さないため)。
 */
export const COMMENTARY: Record<string, CommentaryConfig> = {
  ...EXTRA_COMMENTARY_A,
  ...EXTRA_COMMENTARY_B,
  ...BASE_COMMENTARY,
};
