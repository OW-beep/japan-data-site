import Link from "next/link";

/**
 * 近い指標のランキング同士の「役割分担」を明示する案内(v50)。
 * 同じ指標の逆転・部分集合ページが検索入口として競合しないよう、
 * どのページが何を見るためのものかを各ページ末尾で示す。
 * 重複が強いページや構成指標のページは noindex,follow とし、検索の入口は
 * 代表ページに集約している(v52。実測と判断は lib/rankingData.ts)。
 * ページ自体は残すため、ここからも辿れる。
 */

type Item = { href: string; label: string; role: string };

function ClusterBox({
  title,
  current,
  items,
}: {
  title: string;
  current: string;
  items: Item[];
}) {
  return (
    <nav
      aria-label={title}
      style={{
        marginTop: 36,
        border: "1px solid #e5e7eb",
        borderRadius: 12,
        padding: "16px 18px",
        background: "#f8fafc",
      }}
    >
      <h2 style={{ fontSize: 17, margin: "0 0 8px" }}>{title}</h2>
      <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.9, color: "#374151", fontSize: 14 }}>
        {items.map((it) => (
          <li key={it.href}>
            {it.href === current ? (
              <strong>{it.label}(このページ)</strong>
            ) : (
              <Link prefetch={false} href={it.href} style={{ color: "#1d4ed8" }}>
                {it.label}
              </Link>
            )}
            ：{it.role}
          </li>
        ))}
      </ul>
    </nav>
  );
}

const POPULATION_ITEMS: Item[] = [
  {
    href: "/ranking/population",
    label: "人口ランキング",
    role: "全国の自治体を人口の多い順に見比べる代表ページ(上位100)。",
  },
  {
    href: "/ranking/large-cities",
    label: "人口50万人以上の都市ランキング",
    role: "大都市だけを比べる補助ページ。34自治体すべてが人口ランキング上位100内のため、検索の入口は人口ランキングに集約しています。",
  },
  {
    href: "/ranking/decrease",
    label: "人口が少ない自治体ランキング",
    role: "町村を含む全自治体を人口の少ない順に見るページ。小規模自治体の姿はこちら。",
  },
  {
    href: "/ranking/mid-cities",
    label: "人口30万人以上の都市ランキング",
    role: "上の2ページと重なるため検索の入口は集約し、このページは一覧として残しています。",
  },
  {
    href: "/ranking/smallest-cities",
    label: "人口が少ない市ランキング",
    role: "「市」だけに限った一覧。町村を含む順位は人口が少ない自治体ランキングへ。",
  },
];

export function PopulationClusterNav({ current }: { current: string }) {
  return <ClusterBox title="人口ランキングの使い分け" current={current} items={POPULATION_ITEMS} />;
}

const AGE_ITEMS: Item[] = [
  {
    href: "/ranking/aging",
    label: "高齢化率ランキング",
    role: "65歳以上の割合が高い自治体を見る代表ページ。",
  },
  {
    href: "/ranking/child",
    label: "子ども人口割合ランキング",
    role: "15歳未満の割合が高い自治体を見る代表ページ。",
  },
  {
    href: "/ranking/aging-gap",
    label: "少子高齢化ギャップランキング",
    role: "高齢化率と子ども割合の差を見る補助ページ。上位の顔ぶれが高齢化率とほぼ重なるため、検索の入口は高齢化率に集約しています。",
  },
  {
    href: "/ranking/birth-rate",
    label: "出生率ランキング",
    role: "合計特殊出生率(1人の女性が産む子どもの数の目安)を見るページ。年齢構成の割合とは別の指標です。",
  },
];

export function AgeClusterNav({ current }: { current: string }) {
  return <ClusterBox title="年齢構成ランキングの使い分け" current={current} items={AGE_ITEMS} />;
}

const DENSITY_ITEMS: Item[] = [
  {
    href: "/ranking/density",
    label: "人口密度ランキング",
    role: "自治体の全域面積で割った密度の代表ページ。山地の多い自治体は低く出ます。",
  },
  {
    href: "/ranking/habitable-density",
    label: "可住地人口密度ランキング",
    role: "人が住める土地(可住地)だけで割った密度。上位の顔ぶれが人口密度とほぼ重なる(上位100中89)ため、検索の入口は人口密度に集約し、このページは分母の違いを確認する補助として残しています。",
  },
  {
    href: "/ranking/area",
    label: "面積ランキング",
    role: "自治体の広さそのものを見るページ。密度の分母の大きさを確認できます。",
  },
];

export function DensityClusterNav({ current }: { current: string }) {
  return <ClusterBox title="人口密度ランキングの使い分け" current={current} items={DENSITY_ITEMS} />;
}

const FISCAL_ITEMS: Item[] = [
  {
    href: "/ranking/finance",
    label: "財政力指数ランキング",
    role: "自治体の財政の余裕を見る代表ページ。1を超えると自前の税収で標準的な行政をまかなえる水準です。",
  },
  {
    href: "/ranking/fiscal-health-composite",
    label: "財政健全度スコア",
    role: "財政力・経常収支・自主財源・公債費の4指標を合成した独自スコア。弱点の所在を一度に見る入口です。",
  },
  {
    href: "/ranking/tax-ratio",
    label: "地方税自主財源比率ランキング",
    role: "歳入に占める地方税の割合。順位が財政力指数とほぼ重なる(順位相関0.96)ため、検索の入口は財政力指数に集約し、このページは内訳確認用に残しています。",
  },
  {
    href: "/ranking/balance-ratio",
    label: "経常収支比率ランキング",
    role: "毎年の固定的な支出の圧迫を見る補助ページ。財政健全度スコアの構成指標のため、検索の入口は合成スコアに集約しています。",
  },
  {
    href: "/ranking/debt-service-ratio",
    label: "実質公債費比率ランキング",
    role: "借金返済の負担を見る補助ページ。財政健全度スコアの構成指標のため、検索の入口は合成スコアに集約しています。",
  },
];

export function FiscalClusterNav({ current }: { current: string }) {
  return <ClusterBox title="財政ランキングの使い分け" current={current} items={FISCAL_ITEMS} />;
}

const HOUSEHOLD_ITEMS: Item[] = [
  {
    href: "/ranking/household",
    label: "単独世帯割合ランキング",
    role: "一人暮らし世帯の割合を見る代表ページ。都市部と復興地域で背景が異なります。",
  },
  {
    href: "/ranking/household-size",
    label: "平均世帯人員ランキング",
    role: "1世帯あたりの人数。単独世帯割合とほぼ裏表の順位になる(順位相関-0.93)ため、検索の入口は単独世帯割合に集約し、このページは同居の姿を確認する補助として残しています。",
  },
  {
    href: "/ranking/child",
    label: "子ども人口割合ランキング",
    role: "世帯ではなく人口の年齢構成で子どもの多さを見るページです。",
  },
];

export function HouseholdClusterNav({ current }: { current: string }) {
  return <ClusterBox title="世帯ランキングの使い分け" current={current} items={HOUSEHOLD_ITEMS} />;
}

const YOUNG_FAMILY_ITEMS: Item[] = [
  {
    href: "/ranking/young-adult-migration",
    label: "20代純移動率ランキング",
    role: "若い世代が実際に移ってきているかを見る代表ページ。",
  },
  {
    href: "/ranking/marriage-rate",
    label: "婚姻率ランキング",
    role: "婚姻の動きと年齢構成の若さを映すページです。",
  },
  {
    href: "/ranking/daycare",
    label: "保育園あたり子ども人口ランキング",
    role: "保育の受け皿の余裕を個別に見るページです。",
  },
  {
    href: "/ranking/young-family-attractiveness-index",
    label: "子育て世代吸引力指数",
    role: "上の3指標の合成スコア。上位の顔ぶれが20代純移動率と大きく重なる(上位100中63)ため、検索の入口は個別指標に集約し、このページは合成の姿を確認する補助として残しています。",
  },
];

export function YoungFamilyClusterNav({ current }: { current: string }) {
  return <ClusterBox title="子育て・若い世代ランキングの使い分け" current={current} items={YOUNG_FAMILY_ITEMS} />;
}

const INDUSTRY_ITEMS: Item[] = [
  {
    href: "/ranking/manufacturing",
    label: "第2次産業就業者比率ランキング",
    role: "製造業・建設業で働く人の割合を見る代表ページ。",
  },
  {
    href: "/ranking/foreign-population",
    label: "外国人人口比率ランキング",
    role: "産業の集積とあわせて読むと、働く人の構成が見えてきます。",
  },
  {
    href: "/ranking/industry-diversity-index",
    label: "産業の集中度(HHI)ランキング",
    role: "3産業分類の偏りを測る独自指数。上位が人口密度の高い都心と重なりやすく、分類も粗いため、検索の入口は個別指標に集約し、このページは産業の「形」を確認する補助として残しています。",
  },
];

export function IndustryClusterNav({ current }: { current: string }) {
  return <ClusterBox title="産業ランキングの使い分け" current={current} items={INDUSTRY_ITEMS} />;
}

const MEDICAL_ITEMS: Item[] = [
  {
    href: "/ranking/doctors",
    label: "医師数ランキング",
    role: "人口あたりの医師数。医療の入口として最初に見る代表ページです。",
  },
  {
    href: "/ranking/dentist",
    label: "歯科医師数ランキング",
    role: "歯科の供給を見る補助ページ。医療の入口は医師数ランキングに集約しています。",
  },
  {
    href: "/ranking/pharmacist",
    label: "薬剤師数ランキング",
    role: "調剤・医薬品の供給を見る補助ページ。医師数と上位100中52重複するため、入口は医師数に集約しています。",
  },
  {
    href: "/ranking/hospital",
    label: "病院数ランキング",
    role: "施設の数で見るページ。医師数とはほぼ独立した順位になります。",
  },
  {
    href: "/ranking/elderly-home",
    label: "高齢者施設数ランキング",
    role: "介護の受け皿を見るページです。",
  },
];

export function MedicalClusterNav({ current }: { current: string }) {
  return <ClusterBox title="医療・介護ランキングの使い分け" current={current} items={MEDICAL_ITEMS} />;
}
