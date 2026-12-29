/**
 * 自治体ページ用の「その自治体だけの読み解き」(v49)。
 *
 * 既存ブロックとの役割分担:
 *   ・CityNarrative      … 人口・年齢構成の全国/県内順位(全自治体共通の骨格)
 *   ・CityProfileAnalysis… 指標の組み合わせによるタイプ判定と将来推計
 *   ・CityPrefectureContext … 課税所得・将来人口・ふるさと納税・昼夜間人口の県内順位
 *   ・ここ               … 上のどれも扱っていない「第2層の指標」(出生率・可住地面積割合・
 *                          図書館/公民館の密度・リサイクル率・婚姻件数など)が、
 *                          人口10万人以上の同規模自治体の中でどれだけ外れているかと、
 *                          県人口に占める割合・人口の近い自治体との差から読む固有の考察。
 *
 * 同じ順位の繰り返しを避けるため、人口・高齢化率・子ども割合・人口密度・財政力指数・
 * 医師数・昼間人口比率・課税所得はここでは扱わない。
 *
 * 生成文は、突出した指標の組み合わせ自体が自治体ごとに変わるため、材料から文が決まる。
 * 理由の部分は統計だけでは確定できないので、必ず「推察」「可能性があります」と
 * 分かる表現にする。数値が控えめな分野は低評価の言葉を使わず「苦手分野・伸びしろ」
 * として書く。
 *
 * 集計(全国・同規模の分布、県ごとの並び)はモジュール読み込み時に1回だけ行い、
 * ページごとの計算は二分探索と県内リストの参照だけに抑える(ビルド時間を増やさない)。
 */
import { getAgeRows, type AgeRow } from "./ageRates";
import { applyEstatLatest, estatLatestYear } from "./estatLatest";
import { getCityInsight } from "./cityInsight";
import { prefWithin } from "./municipalities";

/** 同規模比較の母集団。index対象の基準(lib/indexPolicy.ts)と同じ人口10万人以上 */
const PEER_MIN_POP = 100_000;

export type UniqueSection = { heading: string; text: string };

export type CityUniqueInsight = {
  code: string;
  short: string;
  pref: string;
  /** 冒頭の要約1文(最も際立つ材料から作る) */
  lead: string;
  sections: UniqueSection[];
};

const n = (v: number) => Math.round(v).toLocaleString("ja-JP");
const f1 = (v: number) => v.toFixed(1);
const f2 = (v: number) => v.toFixed(2);

/* ---------- 第2層の指標 ---------- */

type Spec = {
  key: string;
  label: string;
  /** 同じグループからは1つだけ選ぶ(似た指標の羅列を避ける) */
  group: string;
  value: (r: AgeRow) => number | null;
  format: (v: number) => string;
  /** 分子の統計年次と分母の基準年の注記(指標ごとに個別表示する。第6週#12) */
  yearNote: (use2025: boolean) => string;
  /** 自分が0のときは材料に選ばない(分布・中央値の母数には0を含める) */
  skipSelfZero?: boolean;
  /** 人口あたり施設数のように、規模の小さい自治体ほど高くなりやすい指標か */
  scaleSensitive?: boolean;
  /** 数値が高い側に外れているときの推察(推察と分かる表現で書く) */
  guessHigh: string;
  /** 自治体の条件(密度・特別区など)で推察を出し分ける場合に使う。あれば guessHigh より優先 */
  guessHighFor?: (r: AgeRow) => string;
  /** 数値が控えめな側に外れているときの推察 */
  guessLow: string;
  /** 控えめな場合に「伸びしろ」として前向きに読む一文(なければ推察のみ) */
  roomLow?: string;
};

const ratio = (a: number | null | undefined, b: number, scale: number) =>
  a != null && b > 0 ? (a / b) * scale : null;

const SPECS: Spec[] = [
  {
    key: "birthRate",
    label: "合計特殊出生率",
    group: "family",
    value: (r) => r.birthRate ?? null,
    format: (v) => f2(v),
    yearNote: () => "2018〜2022年の5年計（厚生労働省「人口動態保健所・市区町村別統計」）",
    guessHigh:
      "子育て世代が住み続けやすい住環境や、子どもを持つ世帯の転入が背景にある可能性があります",
    guessLow:
      "進学・就職で若い世代が集まる一方、結婚・出産の時期に住み替える動きや、単身世帯の多さが影響している可能性があります",
    roomLow: "子育て世代の定着が、今後の人口の動きを左右する伸びしろの分野です",
  },
  {
    key: "marriageRate",
    label: "人口1,000人あたり婚姻件数",
    group: "family",
    // 婚姻件数は人口動態調査の新しい年(2024年)があればそちらを使い、
    // 分母も2025年国勢調査人口にそろえる(旧値2023年件数÷2020年人口のままにしない)
    value: (r) =>
      ratio(r.marriages, estatLatestYear("vital") != null ? r.pop : r.population, 1000),
    format: (v) => `${f1(v)}件`,
    yearNote: (use2025) => {
      const y = estatLatestYear("vital");
      return y != null
        ? `${y}年の婚姻件数（人口動態調査）を${use2025 ? 2025 : 2020}年国勢調査人口で割った値`
        : "2023年の婚姻件数を2020年国勢調査人口で割った値";
    },
    guessHigh:
      "結婚を機に住む場所として選ばれているか、婚姻届の提出先になりやすい立地である可能性があります",
    guessLow:
      "単身世帯や高齢世帯の割合が高く、婚姻件数が人口規模ほどには伸びていない可能性があります",
  },
  {
    key: "habitableRatio",
    label: "面積に占める可住地面積の割合",
    group: "land",
    value: (r) =>
      r.habitableArea != null && r.area != null && r.area > 0
        ? (r.habitableArea / (r.area * 100)) * 100
        : null,
    format: (v) => `${f1(v)}%`,
    yearNote: () => "2024年の可住地面積（SSDSE-A-2026年版）と総面積から算出",
    guessHigh:
      "山林や湖沼が少なく、区域の大部分を宅地・農地・市街地として使える地形であると考えられます",
    guessLow:
      "山地や水面が区域の多くを占め、住める土地が限られた場所に人口が集まる地形であると考えられます",
  },
  {
    key: "primaryShare",
    label: "第1次産業の就業者比率",
    group: "industry",
    value: (r) => {
      const total =
        (r.primaryIndustryWorkers ?? 0) +
        (r.secondaryIndustryWorkers ?? 0) +
        (r.tertiaryIndustryWorkers ?? 0);
      return r.primaryIndustryWorkers != null && total > 0
        ? (r.primaryIndustryWorkers / total) * 100
        : null;
    },
    format: (v) => `${f1(v)}%`,
    yearNote: () => "2020年国勢調査の産業別就業者数から算出",
    guessHigh:
      "人口規模の割に農業・漁業などの基盤が残っており、食料生産の担い手としての性格が強いと推察されます",
    guessLow:
      "就業の中心が製造業やサービス業に移っており、農地や漁港が区域内にあっても働く人の割合としては小さいと推察されます",
  },
  {
    key: "tertiaryShare",
    label: "第3次産業の就業者比率",
    group: "industry",
    value: (r) => {
      const total =
        (r.primaryIndustryWorkers ?? 0) +
        (r.secondaryIndustryWorkers ?? 0) +
        (r.tertiaryIndustryWorkers ?? 0);
      return r.tertiaryIndustryWorkers != null && total > 0
        ? (r.tertiaryIndustryWorkers / total) * 100
        : null;
    },
    format: (v) => `${f1(v)}%`,
    yearNote: () => "2020年国勢調査の産業別就業者数から算出",
    guessHigh:
      "商業・医療・教育などのサービス機能が集積し、区域外からも利用者が集まる拠点性があると推察されます",
    guessLow:
      "製造業など第2次産業の比重が高く、働く場の軸が工場や事業所にある産業構造と推察されます",
  },
  {
    key: "libraryPer100k",
    label: "人口10万人あたり図書館数",
    group: "culture",
    value: (r) => ratio(r.libraryCount, r.population, 100_000),
    format: (v) => `${f1(v)}館`,
    yearNote: () => "2021年度の図書館数（社会教育調査）を2020年国勢調査人口で割った値",
    scaleSensitive: true,
    guessHigh:
      "分館を地区ごとに置くなど、身近な場所で本に触れられる配置を重視してきた可能性があります",
    guessLow:
      "中央館への集約や、公民館・学校図書館との役割分担で補う形になっている可能性があります",
    roomLow: "読書・学習の場の身近さは、暮らしの質の面で伸びしろとして見たい分野です",
  },
  {
    key: "communityPer100k",
    label: "人口10万人あたり公民館数",
    group: "culture",
    // 公民館0館の自治体も分布・中央値の母数に含める(0館を除外すると
    // 「同規模の約96%が上回る」「全国中央値18.8館」と実態より大きく出る。第6週#5)。
    // ただし0館の自治体自身については、地区センター等の別名称の施設で
    // 代替している場合が多いため「伸びしろ」の材料には選ばない(skipSelfZero)。
    value: (r) => ratio(r.communityCenterCount, r.population, 100_000),
    format: (v) => `${f1(v)}館`,
    yearNote: () =>
      "2021年度の公民館数（社会教育調査、0館の自治体を含む）を2020年国勢調査人口で割った値",
    skipSelfZero: true,
    scaleSensitive: true,
    guessHigh:
      "地区ごとの集会・生涯学習の場が細かく配置され、地域活動の受け皿が厚い可能性があります",
    guessLow:
      "集会の場が市民センターや学校施設など、公民館以外の施設に分散している可能性があります",
    roomLow: "住民同士が集まる場の近さは、地域のつながりの面で伸びしろとして見たい分野です",
  },
  {
    key: "clinicPer100k",
    label: "人口10万人あたり診療所数",
    group: "medicalAccess",
    // 診療所数は医療施設調査の新しい年(2024年)があればそちらを使い、
    // 分母も2025年国勢調査人口にそろえる(旧値÷2020年人口のままにしない)
    value: (r) =>
      ratio(r.clinicCount, estatLatestYear("medical") != null ? r.pop : r.population, 100_000),
    format: (v) => `${n(v)}か所`,
    yearNote: (use2025) => {
      const y = estatLatestYear("medical");
      return y != null
        ? `${y}年の診療所数（医療施設調査）を${use2025 ? 2025 : 2020}年国勢調査人口で割った値`
        : "2023年の診療所数を2020年国勢調査人口で割った値";
    },
    scaleSensitive: true,
    guessHigh:
      "かかりつけ医の受け皿が厚く、周辺自治体からの受診も集めている可能性があります",
    guessLow:
      "大病院への集約が進んでいるか、受診先が近隣自治体の医療機関に広がっている可能性があります",
    roomLow: "日常の受診のしやすさは、医療アクセスの面で伸びしろとして見たい分野です",
  },
  {
    key: "dentistsPer100k",
    label: "人口10万人あたり歯科医師数",
    group: "medicalAccess",
    value: (r) => ratio(r.dentistsCount, r.population, 100_000),
    format: (v) => `${n(v)}人`,
    yearNote: () =>
      "2022年の歯科医師数（医師・歯科医師・薬剤師統計）を2020年国勢調査人口で割った値",
    scaleSensitive: true,
    guessHigh:
      "歯科診療所の集積があり、通院圏が区域を越えて広がっている可能性があります",
    guessLow:
      "歯科の受診先が近隣自治体に広がっているか、開業の集積が進んでいない可能性があります",
  },
  {
    key: "elderlyHomePer1000",
    label: "高齢者1,000人あたり老人ホーム数",
    group: "welfare",
    value: (r) => ratio(r.elderlyHomeCount, r.elderly, 1000),
    format: (v) => `${f1(v)}か所`,
    yearNote: (use2025) =>
      `2023年度の老人ホーム数を${use2025 ? 2025 : 2020}年国勢調査の高齢者人口で割った値`,
    guessHigh:
      "介護施設の受け皿が厚く、周辺地域の高齢者の入居先にもなっている可能性があります",
    guessLow:
      "在宅介護や近隣自治体の施設で補う形になっており、施設の整備が需要に追いついていない可能性があります",
    roomLow: "介護の受け皿は、高齢化が進む中で伸びしろとして見たい分野です",
  },
  {
    key: "recyclingRate",
    label: "ごみのリサイクル率",
    group: "environment",
    // 0.0%の自治体も母数に含める(東京23区は個別値なしで母数から外れる)
    value: (r) => r.recyclingRate ?? null,
    format: (v) => `${f1(v)}%`,
    yearNote: () => "2024年度（一般廃棄物処理事業実態調査）",
    guessHigh:
      "分別収集の品目が細かい、資源化施設の処理能力が高いなど、自治体の仕組みの違いが表れている可能性があります",
    guessLow:
      "分別区分や資源化の方法が近隣と異なり、焼却・埋立に回る割合が高くなっている可能性があります",
    roomLow: "ごみの資源化は、仕組みの見直しで改善しやすい伸びしろの分野です",
  },
  {
    key: "elementaryPerChild",
    label: "子ども1万人あたり小学校数",
    group: "education",
    value: (r) => ratio(r.elementarySchoolCount, r.child, 10_000),
    format: (v) => `${f1(v)}校`,
    yearNote: (use2025) =>
      `2024年の小学校数を${use2025 ? 2025 : 2020}年国勢調査の子ども人口で割った値`,
    scaleSensitive: true,
    guessHigh:
      "小規模校が地区ごとに残っており、通学距離の短さが保たれている可能性があります",
    guessLow:
      "1校あたりの児童数が多く、学校の統合や大規模化が進んでいる可能性があります",
  },
  {
    key: "educationPerCapita",
    label: "住民1人あたり教育費",
    group: "spending",
    // educationExpense は千円単位
    value: (r) =>
      r.educationExpense != null && r.population > 0
        ? (r.educationExpense * 1000) / r.population / 10_000
        : null,
    format: (v) => `約${f1(v)}万円`,
    yearNote: () => "2022年度決算の教育費を2020年国勢調査人口で割った値",
    guessHigh:
      "学校施設の整備・改修の時期が重なったか、教育分野への配分を厚くしている可能性があります",
    guessLow:
      "学校施設の更新時期が過ぎているか、教育費の配分が相対的に控えめになっている可能性があります",
  },
  {
    key: "welfareShare",
    label: "歳入に占める民生費の割合",
    group: "spending",
    value: (r) =>
      r.welfareExpense != null && r.totalRevenue != null && r.totalRevenue > 0
        ? (r.welfareExpense / r.totalRevenue) * 100
        : null,
    format: (v) => `${f1(v)}%`,
    yearNote: () => "2022年度決算（地方財政状況調査）",
    guessHigh:
      "高齢者・子育て・生活支援など福祉分野の支出比重が高く、年齢構成や支援需要の大きさが表れている可能性があります",
    guessLow:
      "福祉以外の分野(土木・教育など)への配分が相対的に大きく、支出の組み立てが異なる可能性があります",
  },
  {
    key: "largeRetailPer100k",
    label: "人口10万人あたり大規模小売店舗数",
    group: "commerce",
    value: (r) => ratio(r.largeRetailStoreCount, r.population, 100_000),
    format: (v) => `${f1(v)}店`,
    yearNote: () =>
      "2021年の大規模小売店舗数（経済センサス）を2020年国勢調査人口で割った値",
    scaleSensitive: true,
    guessHigh:
      "大型店が集まり、周辺自治体からも買い物客を集める商業の受け皿になっている可能性があります",
    // 「郊外型」は、特別区や高密度の自治体では前提が合わないため、
    // 特別区でなく人口密度が控えめな場合だけに使う
    guessHighFor: (r) => {
      const density = r.area != null && r.area > 0 ? r.pop / r.area : null;
      const isSpecialWard = r.name.startsWith("東京都 ") && r.name.endsWith("区");
      return !isSpecialWard && density != null && density < 3000
        ? "郊外型の大型店が集まり、周辺自治体からも買い物客を集める商業の受け皿になっている可能性があります"
        : "大型店が集まり、周辺自治体からも買い物客を集める商業の受け皿になっている可能性があります";
    },
    guessLow:
      "買い物の中心が駅前や近隣自治体の商業地にあり、大型店の集積は控えめである可能性があります",
  },
];

/* ---------- 集計(モジュール読み込み時に1回) ---------- */

type Dist = { sorted: number[]; median: number };

function makeDist(values: number[]): Dist {
  const sorted = [...values].sort((a, b) => a - b);
  // 中央値は通常の定義(偶数件では中央2値の平均)。上側中央値だと
  // 公民館数の全国中央値が12.3館ではなく12.4館などとずれる
  const mid = Math.floor(sorted.length / 2);
  const median = sorted.length
    ? sorted.length % 2
      ? sorted[mid]
      : (sorted[mid - 1] + sorted[mid]) / 2
    : 0;
  return { sorted, median };
}

/** v より大きい値の割合(%)。同値が多い指標でも「上回る割合」を正確に出すため */
function pctAbove(d: Dist, v: number): number {
  let lo = 0;
  let hi = d.sorted.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (d.sorted[mid] <= v) lo = mid + 1;
    else hi = mid;
  }
  return d.sorted.length ? ((d.sorted.length - lo) / d.sorted.length) * 100 : 50;
}

/** v より小さい値の割合(%)。100に近いほど母集団の上位 */
function pctBelow(d: Dist, v: number): number {
  let lo = 0;
  let hi = d.sorted.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (d.sorted[mid] < v) lo = mid + 1;
    else hi = mid;
  }
  return d.sorted.length ? (lo / d.sorted.length) * 100 : 50;
}

type Cache = {
  rows: Map<string, AgeRow>;
  use2025: boolean;
  peerCount: number;
  national: Map<string, Dist>;
  peers: Map<string, Dist>;
  /** 県名 → 人口の多い順の自治体リストと県人口合計 */
  byPref: Map<string, { list: AgeRow[]; totalPop: number }>;
};

let cache: Cache | null = null;

function buildCache(): Cache {
  const { rows: baseRows, use2025 } = getAgeRows();
  // 診療所数・婚姻件数は新しい年の統計(医療施設調査2024・人口動態調査2024)に
  // 差し替える。cities.json の旧値のまま2020年人口で割ると、同じページの
  // 他ブロック(2025年基準)と値が食い違うため
  const rows = baseRows.map((r) => ({ ...r, ...applyEstatLatest(r) }));
  const peerRows = rows.filter((r) => r.pop >= PEER_MIN_POP);
  const national = new Map<string, Dist>();
  const peers = new Map<string, Dist>();
  for (const spec of SPECS) {
    const vals = (list: AgeRow[]) =>
      list
        .map((r) => spec.value(r))
        .filter((v): v is number => v != null && Number.isFinite(v));
    national.set(spec.key, makeDist(vals(rows)));
    peers.set(spec.key, makeDist(vals(peerRows)));
  }
  const byPref = new Map<string, { list: AgeRow[]; totalPop: number }>();
  for (const r of rows) {
    const pref = r.name.split(" ")[0];
    const entry = byPref.get(pref) ?? { list: [], totalPop: 0 };
    entry.list.push(r);
    entry.totalPop += r.pop;
    byPref.set(pref, entry);
  }
  for (const entry of byPref.values()) entry.list.sort((a, b) => b.pop - a.pop);
  cache = {
    rows: new Map(rows.map((r) => [r.code, r])),
    use2025,
    peerCount: peerRows.length,
    national,
    peers,
    byPref,
  };
  return cache;
}

/* ---------- 材料の選定 ---------- */

type Material = {
  spec: Spec;
  value: number;
  /** この指標で同規模比較できた自治体数(欠落のある指標では peerCount より少ない) */
  peerN: number;
  /** 同規模自治体の中で v より小さい値の割合(%) */
  peerPct: number;
  /** 同規模自治体の中で v より大きい値の割合(%) */
  peerAbovePct: number;
  nationalMedian: number;
  /** 全国中央値の母数(この指標のデータがある自治体数) */
  nationalN: number;
  yearNote: string;
  /** 中央からの外れ具合 */
  score: number;
  high: boolean;
};

function pickMaterials(c: Cache, row: AgeRow): Material[] {
  const all: Material[] = [];
  for (const spec of SPECS) {
    const value = spec.value(row);
    if (value == null || !Number.isFinite(value)) continue;
    if (spec.skipSelfZero && value === 0) continue;
    const peerPct = pctBelow(c.peers.get(spec.key)!, value);
    all.push({
      spec,
      value,
      peerN: c.peers.get(spec.key)!.sorted.length,
      peerPct,
      peerAbovePct: pctAbove(c.peers.get(spec.key)!, value),
      nationalMedian: c.national.get(spec.key)!.median,
      nationalN: c.national.get(spec.key)!.sorted.length,
      yearNote: spec.yearNote(c.use2025),
      score: Math.abs(peerPct - 50),
      high: peerPct >= 50,
    });
  }
  all.sort((a, b) => b.score - a.score);
  const picked: Material[] = [];
  const usedGroups = new Set<string>();
  for (const m of all) {
    if (picked.length >= 3) break;
    if (usedGroups.has(m.spec.group)) continue;
    // 3件目は、はっきり外れている場合だけ足す(中位の指標の羅列にしない)
    if (picked.length === 2 && m.score < 22) break;
    picked.push(m);
    usedGroups.add(m.spec.group);
  }
  return picked;
}

/** バリアント選択用(ビルドが安定するよう乱数は使わない) */
function hashOf(s: string): number {
  let h = 0;
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

/* ---------- 文章生成 ---------- */

function positionPhrase(m: Material): string {
  if (m.high) {
    const top = Math.max(1, Math.ceil(100 - m.peerPct));
    return `人口10万人以上でこの指標のデータがある${n(m.peerN)}自治体の中で上位約${top}%に入ります`;
  }
  const above = Math.max(1, Math.round(m.peerAbovePct));
  return `人口10万人以上の自治体の中では控えめな水準で、この指標のデータがある同規模${n(m.peerN)}自治体の約${above}%がこれを上回ります`;
}

function materialText(m: Material, variant: number, row: AgeRow): string {
  const { spec } = m;
  const valueTxt = spec.format(m.value);
  const medianTxt = spec.format(m.nationalMedian);
  const guess = m.high ? (spec.guessHighFor?.(row) ?? spec.guessHigh) : spec.guessLow;
  const scaleNote = spec.scaleSensitive
    ? "人口あたりの施設数は、人口規模の小さい自治体ほど高くなりやすいため、全国の中央値との差には規模の影響も含まれます。"
    : "";
  const room = !m.high && spec.roomLow ? `${spec.roomLow}。` : "";

  if (variant === 0) {
    return (
      `${spec.label}は${valueTxt}で、${positionPhrase(m)}` +
      `(全国の市区町村の中央値は${medianTxt}、データのある${n(m.nationalN)}自治体。${m.yearNote})。${guess}。${scaleNote}${room}`
    );
  }
  if (variant === 1) {
    return (
      `${spec.label}が${valueTxt}と、${positionPhrase(m)}` +
      `点が目を引きます(全国の市区町村の中央値は${medianTxt}、データのある${n(m.nationalN)}自治体。${m.yearNote})。理由は統計だけでは確定できませんが、${guess}。${scaleNote}${room}`
    );
  }
  return (
    `${spec.label}(${valueTxt})は、${positionPhrase(m)}` +
    `。全国の市区町村の中央値${medianTxt}(データのある${n(m.nationalN)}自治体。${m.yearNote})と比べても${m.value >= m.nationalMedian ? "高い" : "控えめな"}側にあり、` +
    `${guess}。${scaleNote}${room}` +
    ((m.value >= m.nationalMedian) !== m.high
      ? "全国の市区町村全体には高齢化の進んだ小規模自治体も含まれるため、同規模同士の比較とは見え方が異なります。"
      : "")
  );
}

function prefSection(c: Cache, row: AgeRow, short: string, pref: string): UniqueSection | null {
  const entry = c.byPref.get(pref);
  if (!entry || entry.list.length < 2 || entry.totalPop <= 0) return null;
  const idx = entry.list.findIndex((r) => r.code === row.code);
  if (idx < 0) return null;
  const within = prefWithin(pref);
  const share = (row.pop / entry.totalPop) * 100;
  const above = idx > 0 ? entry.list[idx - 1] : null;
  const below = idx < entry.list.length - 1 ? entry.list[idx + 1] : null;
  const nameOf = (r: AgeRow) => r.name.split(" ").slice(1).join(" ") || r.name;

  let text: string;
  if (!above && below) {
    const ratioTxt =
      below.pop > 0
        ? row.pop / below.pop < 1.05
          ? `2番目に人口の多い${nameOf(below)}とほぼ同規模で、`
          : `2番目に人口の多い${nameOf(below)}の約${f1(row.pop / below.pop)}倍で、`
        : "";
    text =
      `${short}は${pref}で最も人口の多い自治体で、${pref}人口の約${f1(share)}%がここに集まっています。` +
      `${ratioTxt}${within}の雇用・商業・行政の機能が集まる中心としての性格が、人口の集中にも表れていると推察されます。` +
      (share >= 30
        ? `${pref}全体の動きがこの自治体の動向に左右されやすい構造でもあります。`
        : `ただし${pref}人口に占める割合は突出して高いわけではなく、${within}には人口規模の近い自治体が複数並ぶ形です。`);
  } else if (above && row.pop / above.pop >= 0.8) {
    text =
      `${pref}内では${nameOf(above)}に次ぐ人口規模で、その差は${n(above.pop - row.pop)}人と拮抗しています。` +
      `${pref}人口に占める割合は約${f1(share)}%です。${within}に人口規模の近い自治体が並ぶため、雇用や商業の拠点性は1つの自治体に集中せず、分け合う形になっている可能性があります。` +
      (below ? `次に人口の多い${nameOf(below)}とは${n(row.pop - below.pop)}人の差があります。` : "");
  } else if (above && below) {
    text =
      `${pref}人口の約${f1(share)}%を占め、${within}では${nameOf(above)}より${n(above.pop - row.pop)}人少なく、` +
      `${nameOf(below)}より${n(row.pop - below.pop)}人多い位置にあります。` +
      (share >= 10
        ? `${within}での存在感は大きく、${pref}の政策や交通網の計画でも軸になる規模と推察されます。`
        : `${pref}全体から見ると人口の集中度は中程度で、周辺自治体との役割分担の中で成り立つ規模と推察されます。`);
  } else if (above) {
    text =
      `${pref}人口の約${f1(share)}%を占めます。${within}で人口が上回るのは${nameOf(above)}など限られた自治体で、` +
      `${within}では大きな規模の側にあります。周辺自治体からの通勤・通学や買い物の受け皿になっている可能性があります。`;
  } else {
    return null;
  }
  return { heading: `${pref}の中での立ち位置`, text };
}

/**
 * 人口の近い自治体との差。地理的な隣接データはないため、同じ県内で人口が最も近い
 * 自治体(なければ全国で人口が最も近い自治体)と、差の大きい指標で比べる。
 * その旨はコンポーネント側の注記で明示する。
 */
function peerDiffSection(
  c: Cache,
  row: AgeRow,
  short: string,
  pref: string,
  materials: Material[]
): UniqueSection | null {
  const entry = c.byPref.get(pref);
  const samePref = (entry?.list ?? []).filter((r) => r.code !== row.code);
  const nearest = (list: AgeRow[]) =>
    [...list].sort((a, b) => Math.abs(a.pop - row.pop) - Math.abs(b.pop - row.pop))[0];
  let other = samePref.length ? nearest(samePref) : undefined;
  let scope = `${pref}内で`;
  if (!other || other.pop / row.pop > 2.5 || row.pop / other.pop > 2.5) {
    const national = [...c.rows.values()].filter(
      (r) => r.code !== row.code && r.pop >= PEER_MIN_POP
    );
    other = nearest(national);
    scope = "全国で";
  }
  if (!other) return null;
  const otherName = other.name.split(" ").slice(1).join(" ") || other.name;

  // 選定済みの材料を優先し、なければ差の最も大きい指標を探す
  const candidates = [
    ...materials.map((m) => m.spec),
    ...SPECS.filter((s) => !materials.some((m) => m.spec.key === s.key)),
  ];
  let best: { spec: Spec; mine: number; theirs: number; gap: number } | null = null;
  for (const spec of candidates) {
    const mine = spec.value(row);
    const theirs = spec.value(other);
    if (mine == null || theirs == null || mine <= 0 || theirs <= 0) continue;
    const gap = Math.abs(Math.log(mine / theirs));
    if (!best || gap > best.gap) best = { spec, mine, theirs, gap };
    if (materials.some((m) => m.spec.key === spec.key) && gap >= 0.2) break;
  }
  if (!best || best.gap < 0.15) return null;

  const { spec, mine, theirs } = best;
  const higher = mine > theirs;
  const ratioTxt = higher ? `約${f1(mine / theirs)}倍` : `約${f1(theirs / mine)}倍の開き`;
  const text =
    `人口規模が近い自治体と比べると、違いがはっきりするのが${spec.label}です(${spec.yearNote(c.use2025)})。` +
    `${scope}人口が最も近い${otherName}(人口${n(other.pop)}人)では${spec.format(theirs)}なのに対し、` +
    `${short}は${spec.format(mine)}で、${higher ? `${otherName}の${ratioTxt}` : ratioTxt}があります。` +
    (scope.includes("県") || scope.includes("都") || scope.includes("府") || scope.includes("道")
      ? "同じ都道府県内でも、施設の配置や産業の成り立ちが自治体ごとに異なることが、この差に表れていると推察されます。"
      : "人口規模が近くても、施設の配置や産業の成り立ちは自治体ごとに異なり、その違いがこの差に表れていると推察されます。");
  return { heading: `人口の近い${otherName}との違い`, text };
}

function closingSection(short: string, materials: Material[]): UniqueSection | null {
  if (materials.length < 2) return null;
  const [a, b] = materials;
  let text: string;
  if (a.high && !b.high) {
    text =
      `${short}の姿は、${a.spec.label}の際立ちと、${b.spec.label}という苦手分野・伸びしろの組み合わせで読むのが実態に近いと考えられます。` +
      "強みのある分野が暮らしや産業の土台になっている一方、伸びしろの分野は今後の整備や仕組みの見直しで変わりうる部分です。" +
      "数字の大小だけで自治体を評価するのではなく、この組み合わせとして見ることが大切です。";
  } else if (a.high && b.high) {
    text =
      `${a.spec.label}と${b.spec.label}の両方が同規模自治体の中で際立つ点が、${short}の組み合わせの特徴です。` +
      "単独の指標ではなく、複数の分野で受け皿や基盤が厚いことが、暮らしや産業の土台になっている可能性があります。" +
      "一方で、施設や仕組みの維持には継続的な支出が伴うため、将来推計とあわせて持続の形を見ることが大切です。";
  } else if (!a.high && !b.high) {
    text =
      `${a.spec.label}と${b.spec.label}は、いずれも同規模自治体の中では控えめな水準で、${short}にとっての苦手分野・伸びしろにあたります。` +
      "ただし、施設や仕組みは近隣自治体と分け合う形でも成り立つため、数字の控えめさがそのまま暮らしにくさを示すわけではありません。" +
      "周辺自治体との役割分担とあわせて読むことが大切です。";
  } else {
    text =
      `${b.spec.label}の際立ちと、${a.spec.label}という伸びしろの組み合わせが、${short}の現在の姿です。` +
      "分野ごとに強みと伸びしろが分かれるため、全体像は指標を1つずつ確認しながら読む必要があります。";
  }
  return { heading: "組み合わせで読む", text };
}

/* ---------- 本体 ---------- */

/**
 * index対象(人口10万人以上)の自治体向けの固有の読み解き。
 * 対象外の自治体や材料がそろわない場合は null(呼び出し側でも index 判定で絞る)。
 */
export function getCityUniqueInsight(code: string): CityUniqueInsight | null {
  const ins = getCityInsight(code);
  if (!ins || ins.pop < PEER_MIN_POP) return null;
  const c = cache ?? buildCache();
  const row = c.rows.get(code);
  if (!row) return null;

  const materials = pickMaterials(c, row);
  if (materials.length < 2) return null;

  const top = materials[0];
  const leadVariants = [
    `${ins.short}を人口10万人以上の同規模自治体と比べると、まず目を引くのは${top.spec.label}(${top.spec.format(top.value)}、${top.yearNote})です。` +
      `全国順位だけでは見えない、この自治体ならではの偏りを、${prefWithin(ins.pref)}での立ち位置とあわせて読み解きます。`,
    `人口規模の近い自治体同士で比べたとき、${ins.short}で際立つのは${top.spec.label}(${top.spec.format(top.value)}、${top.yearNote})です。` +
      "ここでは、ほかのブロックで扱っていない指標から、この自治体だけの姿を読み解きます。",
    `${ins.short}の特徴は、${top.spec.label}が${top.spec.format(top.value)}(${top.yearNote})と同規模自治体の中で${top.high ? "際立つ" : "控えめな"}点に表れています。` +
      `${ins.pref}人口に占める割合や、人口の近い自治体との差とあわせて見ていきます。`,
  ];
  const lead = leadVariants[hashOf(code) % leadVariants.length];

  const sections: UniqueSection[] = [];
  const prefSec = prefSection(c, row, ins.short, ins.pref);
  if (prefSec) sections.push(prefSec);

  materials.forEach((m, i) => {
    const heading = m.high
      ? `${m.spec.label}が際立つ理由を考える`
      : `${m.spec.label}は伸びしろの分野`;
    sections.push({
      heading,
      text: materialText(m, (hashOf(code + m.spec.key) + i) % 3, row),
    });
  });

  const diffSec = peerDiffSection(c, row, ins.short, ins.pref, materials);
  if (diffSec) sections.push(diffSec);

  const closing = closingSection(ins.short, materials);
  if (closing) sections.push(closing);

  return { code, short: ins.short, pref: ins.pref, lead, sections };
}
