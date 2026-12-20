import Link from "next/link";

/**
 * 「このサイト独自の指標」セクション。
 * 公開データを組み合わせて独自に算出したスコア(複合指標)を、トップで前面に出す。
 */
const INDEXES = [
  {
    href: "/ranking/fiscal-health-composite",
    emoji: "🏅",
    title: "財政健全度スコア",
    desc: "財政力指数・経常収支比率・自主財源比率・実質公債費比率の4指標を統合。",
  },
  {
    href: "/ranking/elderly-support-composite",
    emoji: "🏥",
    title: "高齢者支援体制スコア",
    desc: "医師数・老人ホーム施設数・単独世帯割合を統合(高齢化率TOP300が対象)。",
  },
  {
    href: "/ranking/living-infrastructure-index",
    emoji: "🏘️",
    title: "生活基盤充実度指数",
    desc: "商業集積(小売・飲食店)・公民館数・空き家率を統合。暮らしの土台を比べる。",
  },
];

export default function OriginalIndexSection() {
  return (
    <section style={{ marginTop: 8, marginBottom: 40 }}>
      <h2 style={{ fontSize: 22, fontWeight: 800, margin: "0 0 6px" }}>
        ✨ このサイト独自の指標
      </h2>
      <p style={{ margin: "0 0 14px", fontSize: 13, color: "var(--muted)", lineHeight: 1.8 }}>
        公開データを組み合わせて、独自に算出したスコアです。複数の指標を束ねて、自治体の現状を横並びで比べるための物差しです。将来の予測ではありません。
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: 12,
        }}
      >
        {INDEXES.map((x) => (
          <Link
            prefetch={false}
            key={x.href}
            href={x.href}
            style={{
              display: "block",
              background: "var(--surface)",
              border: "1px solid var(--line)",
              borderTop: "3px solid var(--indigo)",
              padding: "14px 16px",
              textDecoration: "none",
              color: "var(--ink)",
            }}
          >
            <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>
              <span style={{ marginRight: 6 }}>{x.emoji}</span>
              {x.title}
            </div>
            <div style={{ fontSize: 12.5, color: "var(--muted)", lineHeight: 1.7 }}>{x.desc}</div>
          </Link>
        ))}
      </div>
    </section>
  );
}
