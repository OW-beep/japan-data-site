import Link from "next/link";
import { getCityInsight } from "@/lib/cityInsight";

type Props = {
  code: string;
  cityName: string;
  pref: string;
};

const RANKING_BY_LABEL: Record<string, string> = {
  "人口": "/ranking/population",
  "高齢化率": "/ranking/aging",
  "子ども人口割合": "/ranking/child",
  "人口密度": "/ranking/density",
  "財政力指数": "/ranking/finance",
};

/**
 * 自治体ページの「次の一歩」導線(v35で追加)。
 *
 * 監査で「次の行動に寄与するきっかけ」が japan-data 側の弱みだったため、
 * ページを読んだ後に読者が取りうる行動(比べる・順位表で確認する・県内を見る・
 * レポートで深掘りする)を、末尾に共通ブロックとして置く。
 * ランキングへのリンクは、その自治体で際立つ指標(insight.standouts)に合わせて変える。
 */
export default function CityNextSteps({ code, cityName, pref }: Props) {
  const ins = getCityInsight(code);
  const standout = ins?.standouts[0];
  const rankingHref = standout
    ? (RANKING_BY_LABEL[standout.label] ?? "/ranking/population")
    : "/ranking/population";

  const items: { icon: string; title: string; desc: string; href: string }[] = [
    {
      icon: "⚖️",
      title: "気になる街と並べて比べる",
      desc: `${cityName}と候補の街を、人口・財政・医療・平均寿命など18指標で横並びに比較できます。引っ越し先や移住先の絞り込みに。`,
      href: `/compare?a=${code}`,
    },
    {
      icon: "🏆",
      title: "全国ランキングで順位を見る",
      desc: standout
        ? `${cityName}が全国で際立つ「${standout.label}」の順位表を開きます。全自治体の中での位置を確認できます。`
        : "人口・高齢化率・財政力指数など、全国の順位表で位置を確認できます。",
      href: rankingHref,
    },
    {
      icon: "🏘️",
      title: `${pref}の自治体を見る`,
      desc: `同じ${pref}の自治体のデータと県内順位を一覧できます。近くの街との違いを見る入口に。`,
      href: `/prefecture/${encodeURIComponent(pref)}`,
    },
    {
      icon: "📄",
      title: "自治体調査レポートで深掘りする",
      desc: "数字の背景まで知りたいときは、1自治体を17ページ前後で分析した調査レポート(無料サンプルあり)が使えます。",
      href: "/reports",
    },
  ];

  return (
    <section
      style={{
        background: "#ffffff",
        border: "1px solid #e5e7eb",
        borderRadius: 18,
        padding: 34,
        marginBottom: 40,
      }}
    >
      <h2 style={{ fontSize: 26, fontWeight: 800, marginBottom: 10 }}>
        {cityName}をもっと調べる:次の一歩
      </h2>
      <p style={{ lineHeight: 1.9, color: "#374151", marginBottom: 20 }}>
        このページの数字は出発点です。目的に合わせて、次の調べ方に進めます。
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
          gap: 14,
        }}
      >
        {items.map((it) => (
          <Link
            key={it.href + it.title}
            prefetch={false}
            href={it.href}
            style={{
              display: "block",
              border: "1px solid #e5e7eb",
              borderRadius: 14,
              padding: "18px 20px",
              textDecoration: "none",
              color: "#111827",
              background: "#f8fafc",
            }}
          >
            <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 8 }}>
              {it.icon} {it.title}
            </div>
            <div style={{ fontSize: 13.5, lineHeight: 1.8, color: "#4b5563" }}>{it.desc}</div>
          </Link>
        ))}
      </div>
    </section>
  );
}
