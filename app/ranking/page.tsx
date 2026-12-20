import Link from "next/link";
import type { Metadata } from "next";
import { RANKING_NOINDEX_SLUGS } from "@/lib/rankingData";

export const metadata: Metadata = {
  alternates: { canonical: "/ranking" },
  title: "ランキング一覧",
  description:
    "全国自治体の人口・出生率・高齢化率・人口密度・面積・財政力指数など、全ランキングの一覧ページです。",
};

const rankings = [
  { href: "/ranking/population", emoji: "🏙", label: "人口ランキング" },
  { href: "/ranking/large-cities", emoji: "🌆", label: "人口50万人以上の都市ランキング" },
  { href: "/ranking/churn", emoji: "🔄", label: "人口の入れ替わり率ランキング" },
  { href: "/ranking/traffic-accident-city", emoji: "🚗", label: "交通事故ランキング(市区町村別)" },
  { href: "/ranking/icy-road-accident", emoji: "❄️", label: "凍結・積雪路面の事故ランキング" },
  { href: "/ranking/aging-gap", emoji: "⚖️", label: "少子高齢化ギャップランキング" },
  { href: "/ranking/birth-rate", emoji: "👶", label: "出生率ランキング" },
  { href: "/ranking/child", emoji: "🧒", label: "子どもが多い自治体" },
  { href: "/ranking/aging", emoji: "🧓", label: "高齢化率ランキング" },
  { href: "/ranking/density", emoji: "🏘️", label: "人口密度ランキング" },
  { href: "/ranking/area", emoji: "🗺️", label: "面積ランキング" },
  { href: "/ranking/finance", emoji: "💰", label: "財政力指数ランキング" },
  { href: "/ranking/taxable-income", emoji: "💴", label: "所得ランキング(市区町村別)" },
  { href: "/ranking/light-car", emoji: "🚗", label: "軽自動車が多い街ランキング" },
  { href: "/ranking/decline", emoji: "📊", label: "社会増減率ランキング" },
  { href: "/ranking/household", emoji: "🏠", label: "単独世帯割合ランキング" },
  { href: "/ranking/household-size", emoji: "👨‍👩‍👧‍👦", label: "平均世帯人員ランキング" },
  { href: "/ranking/doctors", emoji: "🩺", label: "医師数ランキング" },
  { href: "/ranking/life-expectancy", emoji: "🍀", label: "平均寿命ランキング" },
  { href: "/ranking/unemployment", emoji: "💼", label: "完全失業率ランキング" },
  { href: "/ranking/manufacturing", emoji: "🏭", label: "第2次産業(製造業など)就業者比率ランキング" },
  { href: "/ranking/tax-ratio", emoji: "💴", label: "地方税自主財源比率ランキング" },
  { href: "/ranking/school-crowding", emoji: "🏫", label: "小学校1校あたり子ども人口ランキング" },
  { href: "/ranking/welfare-ratio", emoji: "🤝", label: "民生費比率ランキング" },
  { href: "/ranking/habitable-density", emoji: "🏔️", label: "可住地人口密度ランキング" },
  { href: "/ranking/natural-change", emoji: "👶", label: "自然増減率ランキング" },
  { href: "/ranking/decrease", emoji: "📉", label: "人口が少ない自治体ランキング" },
  { href: "/ranking/foreign-population", emoji: "🌏", label: "外国人人口比率ランキング" },
  { href: "/ranking/retail-access", emoji: "🛒", label: "高齢者あたり小売店数ランキング" },
  { href: "/ranking/balance-ratio", emoji: "🧮", label: "経常収支比率ランキング" },
  { href: "/ranking/debt-service-ratio", emoji: "💳", label: "実質公債費比率ランキング" },
  { href: "/ranking/education-expense", emoji: "🏫", label: "教育費ランキング(住民一人あたり)" },
  { href: "/ranking/marriage-rate", emoji: "💍", label: "婚姻率ランキング" },
  { href: "/ranking/divorce-rate", emoji: "💔", label: "離婚率ランキング" },
  { href: "/ranking/daycare", emoji: "🧸", label: "保育園あたり子ども人口ランキング" },
  { href: "/ranking/restaurant", emoji: "🍜", label: "飲食店密度ランキング" },
  { href: "/ranking/library", emoji: "📚", label: "図書館数ランキング" },
  { href: "/ranking/vacant-house", emoji: "🏚️", label: "空き家率ランキング" },
  { href: "/ranking/capital-elevation", emoji: "⛰️", label: "県庁所在地 標高ランキング" },
  { href: "/ranking/real-estate-price", emoji: "🏠", label: "不動産価格ランキング" },
  { href: "/ranking/corporate-growth", emoji: "🏢", label: "新設法人純増数ランキング" },
  { href: "/ranking/furusato-nozei", emoji: "🎁", label: "ふるさと納税受入額ランキング" },
  { href: "/ranking/agri", emoji: "🌾", label: "農業産出額ランキング(品目別)" },
  { href: "/ranking/daytime-ratio", emoji: "🌆", label: "昼夜間人口比率ランキング" },
  { href: "/ranking/elderly-home", emoji: "🏡", label: "高齢者施設数ランキング" },
  { href: "/ranking/dentist", emoji: "🦷", label: "歯科医師数ランキング" },
  { href: "/ranking/pharmacist", emoji: "💊", label: "薬剤師数ランキング" },
  { href: "/ranking/hospital", emoji: "🏥", label: "病院数ランキング" },
  { href: "/ranking/retail-store", emoji: "🏬", label: "大型小売店数ランキング" },
  { href: "/ranking/young-adult-migration", emoji: "🎒", label: "20代純移動率ランキング" },
  { href: "/ranking/recycling-rate", emoji: "♻️", label: "ごみのリサイクル率ランキング" },
  { href: "/ranking/community-center", emoji: "🏘️", label: "公民館数ランキング" },
  { href: "/ranking/income", emoji: "💰", label: "平均年収ランキング(都道府県別)" },
  { href: "/ranking/crime-rate", emoji: "🚨", label: "刑法犯認知件数ランキング(都道府県別)" },
  { href: "/ranking/traffic-accident-rate", emoji: "🚗", label: "交通事故発生件数ランキング(都道府県別)" },
  { href: "/ranking/fiscal-health-composite", emoji: "🏅", label: "財政健全度スコア(複合指数)" },
  { href: "/ranking/elderly-support-composite", emoji: "🏥", label: "高齢者支援体制スコア(複合指数)" },
  { href: "/ranking/industry-diversity-index", emoji: "🏭", label: "産業の多様性指数(複合指数)" },
  { href: "/ranking/young-family-attractiveness-index", emoji: "👨‍👩‍👧", label: "子育て世代吸引力指数(複合指数)" },
  { href: "/ranking/living-infrastructure-index", emoji: "🏘️", label: "生活基盤充実度指数(複合指数)" },
  { href: "/ranking/bedroom-town-finance", emoji: "💼", label: "ベッドタウン財政力ランキング(複合指数)" },
  { href: "/ranking/mid-cities", emoji: "🏙️", label: "人口30万人以上の都市ランキング" },
  { href: "/ranking/smallest-cities", emoji: "🏘️", label: "人口が少ない市ランキング" },
];

// 代表ページと重複が強い補助ページ(noindex,follow)。検索の入口は代表ページに
// 集約し、一覧では下段に分けて置く。v52でindex対象は非農業32種と
// 農業の親・代表8品目の合計41種に集約した(lib/rankingData.ts)。
const isAuxiliary = (href: string) =>
  RANKING_NOINDEX_SLUGS.includes(href.replace("/ranking/", ""));

export default function Page() {
  return (
    <main style={wrap}>
      <h1 style={title}>📊 ランキング一覧</h1>

      <p style={lead}>
        全国自治体データランキングのランキング一覧です。検索の入口として厚く解説している
        代表ページを上段に、代表ページと重なる切り口の補助ページを下段に分けています。
        補助ページでも順位表と全件検索・絞り込み・CSVダウンロードはそのまま使えます。
      </p>

      <div style={grid}>
        {rankings
          .filter((r) => !isAuxiliary(r.href))
          .map((r) => (
            <Link prefetch={false} key={r.href} href={r.href} style={card}>
              {r.emoji} {r.label}
            </Link>
          ))}
      </div>

      <h2 style={{ fontSize: 18, marginTop: 36, marginBottom: 8 }}>
        補助ページ(代表ページと重なる切り口)
      </h2>
      <p style={lead}>
        下のページは、代表ページと上位の顔ぶれが大きく重なる、構成指標である、
        対象が47都道府県や一部の自治体に限られる、といった理由で、検索の入口を
        代表ページに集約しています。分母や切り口の違いを確認したいときの補助として
        残しており、各ランキングの全件検索・絞り込みとCSVダウンロードは使えます。
        農業の個別品目も同様に、親ページと代表8品目を入口とし、残りは補助ページです。
      </p>
      <div style={grid}>
        {rankings
          .filter((r) => isAuxiliary(r.href))
          .map((r) => (
            <Link prefetch={false} key={r.href} href={r.href} style={card}>
              {r.emoji} {r.label}
            </Link>
          ))}
      </div>
    </main>
  );
}

const wrap: React.CSSProperties = {
  maxWidth: 900,
  margin: "0 auto",
  padding: 24,
};

const title: React.CSSProperties = {
  fontSize: 24,
  fontWeight: 900,
  marginBottom: 12,
};

const lead: React.CSSProperties = {
  color: "#4b5563",
  lineHeight: 1.8,
  marginBottom: 20,
};

const grid: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
  gap: 12,
};

const card: React.CSSProperties = {
  padding: 18,
  background: "white",
  borderRadius: 14,
  textDecoration: "none",
  color: "#111",
  fontWeight: 700,
  boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
};
