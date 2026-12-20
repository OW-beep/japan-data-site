import Link from "next/link";

/**
 * トップ冒頭の「掛け合わせで分かったこと」(v56)。
 * ランキング一覧ではなく、2指標を突き合わせた発見そのものを主役にする。
 * 数値は各分析記事で実集計した順位相関。棒は相関の強さと向きの可視化で、
 * 因果を示すものではない旨を明記する。
 */
const FINDINGS = [
  {
    href: "/articles/pharmacist-access-analysis",
    q: "薬剤師が多い街は、医師も多い？",
    a: "医療資源は集まる傾向がはっきり出た",
    r: 0.6,
    note: "薬剤師数 × 医師数",
  },
  {
    href: "/articles/life-expectancy-vacant-house-analysis",
    q: "空き家が多い街は短命？",
    a: "関係はあるが、「空き家」の中身が街ごとに違う",
    r: -0.34,
    note: "平均寿命 × 空き家率",
  },
  {
    href: "/articles/doctors-life-expectancy-analysis",
    q: "医師が多い街ほど長生き？",
    a: "相関は弱い。行政境界と医療圏のずれが読み方を分ける",
    r: 0.2,
    note: "平均寿命 × 医師数・1,732自治体",
  },
  {
    href: "/articles/recycling-rate-analysis",
    q: "人口が多い街ほどリサイクル率が高い？",
    a: "ほぼ無関係。率の裏にある集計の前提が効いていた",
    r: -0.02,
    note: "リサイクル率 × 人口規模",
  },
];

export default function CrossFindings() {
  return (
    <section style={{ maxWidth: 1000, margin: "8px auto 40px" }} aria-label="掛け合わせ分析の発見">
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, margin: 0 }}>掛け合わせで分かったこと</h2>
        <Link prefetch={false} href="/methodology" style={{ fontSize: 13, fontWeight: 700, color: "var(--indigo)", textDecoration: "none" }}>
          方法と限界 →
        </Link>
      </div>
      <p style={{ color: "#4b5563", lineHeight: 1.9, margin: "8px 0 16px" }}>
        このサイトの中心は順位表ではなく、指標同士を自治体ごとに突き合わせる分析です。
        直感とずれた結果ほど、例外と第三の要因まで掘り下げています。
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 12 }}>
        {FINDINGS.map((f) => (
          <Link
            prefetch={false}
            key={f.href}
            href={f.href}
            style={{ display: "block", border: "1px solid #e5e7eb", borderRadius: 14, padding: "18px 20px", background: "#fff", textDecoration: "none", color: "inherit" }}
          >
            <div style={{ fontWeight: 800, color: "#111827", lineHeight: 1.6 }}>{f.q}</div>
            <div style={{ fontSize: 13.5, color: "#4b5563", lineHeight: 1.8, marginTop: 6 }}>{f.a}</div>
            <div aria-hidden="true" style={{ position: "relative", height: 10, background: "#f3f4f6", borderRadius: 999, marginTop: 14 }}>
              <div style={{ position: "absolute", left: "50%", top: -2, bottom: -2, width: 2, background: "#9ca3af" }} />
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  bottom: 0,
                  borderRadius: 999,
                  background: f.r >= 0 ? "#2563eb" : "#d97706",
                  left: f.r >= 0 ? "50%" : `${50 + f.r * 50}%`,
                  width: `${Math.max(Math.abs(f.r) * 50, 1.5)}%`,
                }}
              />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#6b7280", marginTop: 6 }}>
              <span>{f.note}</span>
              <span>順位相関 {f.r > 0 ? "+" : ""}{f.r.toFixed(2)}</span>
            </div>
          </Link>
        ))}
      </div>
      <p style={{ fontSize: 12.5, color: "#6b7280", lineHeight: 1.8, marginTop: 10 }}>
        棒は順位相関の向きと強さです。相関は因果ではなく、各記事で例外自治体と限界を確認できます。
      </p>
    </section>
  );
}
