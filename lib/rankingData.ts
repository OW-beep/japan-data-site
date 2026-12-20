/**
 * ランキングの「道具化」(全件検索・絞り込み・CSV)用の共有データ生成と、
 * index 方針(index 対象と noindex,follow にしたページの一覧)。
 *
 * データは lib/rankingCommentary.ts の COMMENTARY.rows()
 * (= ランキングページと同じ式・同じ除外条件で全対象自治体を返す)から作る。
 * 農業品目は lib/agriOutput.ts の上位100件(原データが上位のみ保持)が全件。
 *
 * 配信方式: app/ranking/data/[file]/route.ts がビルド時に静的生成する
 * CSV / JSON。ページ本体には全件データを埋め込まず、道具を開いたときに
 * JSON を1回だけ取得する(初期表示と Vercel の関数実行を増やさない)。
 */
import { COMMENTARY } from "./rankingCommentary";
import { getAgriItem, getAgriSlugs, oku } from "./agriOutput";

/**
 * v52 の index 方針(2026-12-17)。ランキングの検索入口を強い代表ページに
 * 集約し、index 対象は合計41種に絞る。
 *   - 非農業ランキング 32種(RANKING_INDEX_SLUGS)
 *   - 農業の親ページ /ranking/agri 1種
 *   - 農業品目 8種(AGRI_INDEX_SLUGS: 総合・米・野菜・果実・肉用牛・
 *     生乳・りんご・みかん)。残り16品目は親ページを入口とする補助ページ。
 * 判断は、固有テキスト量(page.tsx 内の日本語文字数。実施前は1,200字未満が
 * 38種)、上位100の重なり・順位相関の全ペア実測、派生・合成・部分集合か
 * どうか、検索意図の独立性で行った。noindex ページも削除せず、全件検索・
 * 絞り込み・並び替え・CSV の道具と順位表はそのまま残す(follow 維持)。
 * sitemap からの除外は、この一覧(RANKING_NOINDEX_SLUGS /
 * AGRI_NOINDEX_SLUGS)に合わせて行うこと。逆に sitemap に載せる
 * ランキングは RANKING_INDEX_SLUGS と "/ranking/agri" と
 * AGRI_INDEX_SLUGS の品目だけにすること。
 */
export const RANKING_INDEX_SLUGS: readonly string[] = [
  "population", "decrease", "aging", "child", "birth-rate", "decline",
  "natural-change", "churn", "young-adult-migration", "density", "area",
  "household", "daytime-ratio", "vacant-house", "foreign-population",
  "finance", "fiscal-health-composite", "taxable-income", "income",
  "doctors", "hospital", "elderly-home", "life-expectancy",
  "manufacturing", "unemployment", "marriage-rate", "daycare",
  "furusato-nozei", "real-estate-price", "traffic-accident-city",
  "living-infrastructure-index", "elderly-support-composite",
];

/**
 * noindex,follow とするランキング slug。
 * ページ自体は残し、代表ページと一覧の「補助ページ」欄から辿れる。
 * sitemap からの除外はこの一覧に合わせて行うこと。
 */
export const RANKING_NOINDEX_SLUGS: readonly string[] = [
  // v50 以前から noindex
  "aging-gap", // 高齢化率と上位100中92重複、順位相関0.99
  "bedroom-town-finance", // 昼夜間人口比率の逆向きで上位100中70重複、相関-1.00
  "mid-cities", // 人口ランキング上位の部分集合(70自治体すべてが上位100内)
  "smallest-cities", // 人口が少ない自治体ランキングの「市」限定の部分集合
  // v51 で追加
  "habitable-density", // 人口密度と上位100中89・上位50中49重複、順位相関0.95
  "tax-ratio", // 財政力指数と上位100中74重複、順位相関0.96
  "household-size", // 単独世帯割合と順位相関-0.93(ほぼ裏表)
  "young-family-attractiveness-index", // 構成指標(20代純移動率)と上位100中63重複
  "industry-diversity-index", // 人口密度系と上位100中57〜61重複、3分類HHIの粗さ
  // v52 で追加(代表ページへ集約。重複率は上位100の重なり、逆向き含む)
  "large-cities", // 34自治体すべてが人口ランキング上位100内(完全な部分集合)、相関1.00
  "icy-road-accident", // 事故クラスタの代表は市区町村別事故件数。凍結・積雪割合は気候の裏返しで意図が狭く対象751限定
  "light-car", // 出生率と上位100中41重複。車社会の代理指標で単独の検索意図が弱い
  "school-crowding", // 人口が少ない自治体と逆向き58重複・相関-0.74、人口密度と44重複・相関0.84
  "welfare-ratio", // 人口密度と上位100中58重複、相関0.85。財政の入口は財政力指数・財政健全度スコア
  "balance-ratio", // 財政健全度スコアの構成指標。単独ページは合成スコアへ集約
  "debt-service-ratio", // 財政健全度スコアの構成指標(逆向き36重複、相関-0.74)
  "education-expense", // 歳出の内訳指標。財政の入口は財政力指数・財政健全度スコアに集約
  "divorce-rate", // 婚姻率と対の指標で意図が弱く単年変動も大きい。入口は婚姻率
  "restaurant", // 高齢者あたり小売店数と逆向き48重複、相関-0.67。生活基盤充実度指数の構成要素
  "library", // 対象283自治体のみで、人口ランキングと逆向き46重複。生活基盤の入口は合成指数
  "capital-elevation", // 47都道府県のみの標高トリビアで自治体比較ではない
  "corporate-growth", // 不動産価格と上位100中56重複。大都市集中の代理指標で意図が弱い
  "dentist", // 薬剤師数と上位100中43重複。医療の入口は医師数に集約
  "pharmacist", // 医師数と上位100中52重複、相関0.80。医療の入口は医師数に集約
  "retail-store", // 高齢者あたり小売店数と逆向き31重複。生活基盤充実度指数の構成要素
  "retail-access", // 飲食店密度と逆向き48重複、相関-0.67。生活基盤充実度指数の構成要素
  "recycling-rate", // 他指標との重なりは小さい(最大19)が、制度差が大きく単独意図が狭い
  "community-center", // 民生費比率と逆向き29重複、相関-0.61。生活基盤充実度指数の構成要素
  "crime-rate", // 47都道府県のみ。年収ランキングと同じ47件の顔ぶれで自治体比較ではない
  "traffic-accident-rate", // 47都道府県のみ。事故の入口は市区町村別ランキングに集約
];

/** index 対象とする農業品目 slug(v52)。入口は親ページとこの8品目。 */
export const AGRI_INDEX_SLUGS: readonly string[] = [
  "total", // 農業全体の規模
  "rice", // 主食・公表1,499市町村で秘匿なし
  "vegetables", // 野菜カテゴリの入口(個別野菜はここへ集約)
  "fruits", // 果実カテゴリの入口(個別果実はここへ集約)
  "beef", // 畜産の代表・秘匿なし
  "milk", // 酪農の代表、上位100の公表98件
  "apple", // 産地検索の意図が強く、青森県への集中が際立つ
  "mikan", // 産地検索の意図が強く、沿岸部産地の顔ぶれが独立
];

/**
 * noindex,follow とする農業品目 slug。
 * 検索の入口は親ページ(/ranking/agri)とカテゴリ品目(野菜・果実)に
 * 集約し、品目ページは一覧・道具として残す。
 */
export const AGRI_NOINDEX_SLUGS: readonly string[] = [
  // v51: 公表が少ない/上位100の半数以上が非公表
  "peach", // 公表133市町村、上位100の公表は59件
  "broiler", // 公表111市町村
  "tea", // 公表112市町村
  "sweetpotato", // 上位100の公表は28件(秘匿1,277)
  "potato", // 上位100の公表は41件(秘匿1,277)
  "pear", // 上位100の公表は48件
  // v52: 親・カテゴリ品目へ集約(重複率は上位100の重なり)
  "strawberry", // 野菜と44重複、秘匿642
  "grape", // 果実と50重複
  "pork", // 総合と40重複、公表208・秘匿380
  "egg", // 豚と39重複、公表253・秘匿322
  "tomato", // 野菜と44重複、秘匿372
  "cabbage", // 野菜と46重複、秘匿352
  "onion", // 上位100の公表56件、秘匿286
  "negi", // 野菜と38重複、秘匿430
  "cucumber", // 野菜と32重複、秘匿323
  "flowers", // いちごと30重複。花き単独の意図は親ページから辿る形にする
];

export type RankingToolRow = {
  rank: number;
  name: string;
  /** 人口(都道府県単位・標高など人口が意味を持たないものは 0) */
  population: number;
  /** 指標値。農業の非公表は null */
  value: number | null;
  /** 農業のみ: 県内順位 */
  prefRank?: number;
};

export type RankingToolData = {
  slug: string;
  metricName: string;
  unit: string;
  digits: number;
  direction: "high" | "low";
  scope?: string;
  /** 全件か、上位100件のみか(農業) */
  coverage: "all" | "top100";
  rows: RankingToolRow[];
};

/** COMMENTARY にある slug の全件データ(順位順) */
export function getRankingToolData(slug: string): RankingToolData | null {
  const cfg = COMMENTARY[slug];
  if (!cfg) return null;
  const sorted = [...cfg.rows()].sort((a, b) =>
    cfg.direction === "high" ? b.value - a.value : a.value - b.value
  );
  return {
    slug,
    metricName: cfg.metricName,
    unit: cfg.unit,
    digits: cfg.digits,
    direction: cfg.direction,
    scope: cfg.scope,
    coverage: "all",
    rows: sorted.map((r, i) => ({
      rank: i + 1,
      name: r.name,
      population: r.population,
      value: r.value,
    })),
  };
}

/** 農業品目のデータ(原データが保持する上位100件) */
export function getAgriToolData(slug: string): RankingToolData | null {
  const item = getAgriItem(slug);
  if (!item) return null;
  return {
    slug: `agri-${slug}`,
    metricName: slug === "total" ? "農業産出額(総合)" : `${item.label}の産出額`,
    unit: "億円",
    digits: 1,
    direction: "high",
    scope: `数値公表${item.producers.toLocaleString()}市町村・非公表${item.secret.toLocaleString()}市町村のうち上位100件`,
    coverage: "top100",
    rows: item.top
      .filter((r) => r.rn <= 100)
      .slice(0, 100)
      .map((r) => ({
        rank: r.rn,
        name: `${r.pref} ${r.city}`,
        population: 0,
        value: r.v == null ? null : Number(oku(r.v)),
        prefRank: r.rp,
      })),
  };
}

/** 静的 route で生成するファイル名の一覧(拡張子つき) */
export function rankingDataFileNames(): string[] {
  const names: string[] = [];
  for (const slug of Object.keys(COMMENTARY)) {
    names.push(`${slug}.csv`, `${slug}.json`);
  }
  for (const slug of getAgriSlugs()) {
    names.push(`agri-${slug}.csv`, `agri-${slug}.json`);
  }
  return names;
}

/** ファイル名(例: "population.csv" / "agri-rice.json")からデータを引く */
export function getRankingDataByFileName(
  fileName: string
): { data: RankingToolData; format: "csv" | "json" } | null {
  const m = /^([a-z0-9-]+)\.(csv|json)$/.exec(fileName);
  if (!m) return null;
  const [, slug, format] = m as unknown as [string, string, "csv" | "json"];
  const data = slug.startsWith("agri-")
    ? getAgriToolData(slug.slice("agri-".length))
    : getRankingToolData(slug);
  return data ? { data, format } : null;
}

const csvCell = (v: string | number) => {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** CSV 本文(UTF-8 BOM 付き。Excel でそのまま開ける) */
export function rankingDataToCsv(data: RankingToolData): string {
  const isAgri = data.slug.startsWith("agri-");
  const header = isAgri
    ? ["全国順位", "自治体", "産出額(億円)", "県内順位", "備考"]
    : [
        "順位",
        "自治体",
        "人口",
        data.unit ? `${data.metricName}(${data.unit})` : data.metricName,
      ];
  const lines = [header.map(csvCell).join(",")];
  for (const r of data.rows) {
    if (isAgri) {
      lines.push(
        [
          r.rank,
          r.name,
          r.value == null ? "" : r.value.toFixed(data.digits),
          r.prefRank ?? "",
          r.value == null ? "数値非公表(秘匿)" : "",
        ]
          .map(csvCell)
          .join(",")
      );
    } else {
      lines.push(
        [
          r.rank,
          r.name,
          r.population > 0 ? r.population : "",
          r.value == null ? "" : Number(r.value.toFixed(Math.max(data.digits, 4))),
        ]
          .map(csvCell)
          .join(",")
      );
    }
  }
  return "\uFEFF" + lines.join("\r\n") + "\r\n";
}
