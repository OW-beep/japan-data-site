import { getCityInsight } from "@/lib/cityInsight";

/**
 * 自治体ページ冒頭の「掛け合わせレンズ」(v56、index対象のみ)。
 * 順位の列挙ではなく、人口の動き×年齢構成×財政を全国平均との差で
 * 1枚に可視化し、その街固有の組み合わせを先に読ませる。
 * 数値が控えめな分野は評価ではなく「苦手分野・伸びしろ」として扱う。
 */
export default function CityCrossLens({ code }: { code: string }) {
  const ins = getCityInsight(code);
  if (!ins) return null;

  const rows = [
    {
      label: "人口の動き 2020→2025年",
      value: `${ins.popChangePct > 0 ? "+" : ""}${ins.popChangePct.toFixed(1)}%`,
      diff: ins.popChangePct,
      scale: 10,
      note: `全国${ins.popChangeTotal.toLocaleString()}市区町村中${ins.popChangeRank.toLocaleString()}位（2020年人口が0の双葉町を除く）`,
    },
    {
      label: "高齢化率（全国平均との差）",
      value: `${ins.elderlyRate.toFixed(1)}%`,
      diff: ins.elderlyRate - ins.elderlyNat,
      scale: 15,
      note: `全国平均${ins.elderlyNat.toFixed(1)}%・${ins.pref}平均${ins.elderlyPref.toFixed(1)}%`,
    },
    {
      label: "子ども割合（全国平均との差）",
      value: `${ins.childRate.toFixed(1)}%`,
      diff: ins.childRate - ins.childNat,
      scale: 8,
      note: `全国平均${ins.childNat.toFixed(1)}%・${ins.pref}平均${ins.childPref.toFixed(1)}%`,
    },
    ...(ins.financeIndex != null
      ? [
          {
            label: "財政力指数（全国平均0.49との差）",
            value: ins.financeIndex.toFixed(2),
            diff: (ins.financeIndex - 0.49) * 20,
            scale: 15,
            note: `財政力指数のある${ins.financeCount.toLocaleString()}団体中${ins.financeRank?.toLocaleString()}位`,
          },
        ]
      : []),
  ];

  // 読み解きは4択の定型文にせず、最も大きく外れている軸を名指しする。
  // どの軸が主役になるかは自治体ごとに変わる。
  const axes = [
    { name: "人口の動き", dev: Math.abs(ins.popChangePct) / 10, text: `人口の動き（2020→2025年で${ins.popChangePct > 0 ? "+" : ""}${ins.popChangePct.toFixed(1)}%、全国${ins.popChangeRank}位/${ins.popChangeTotal.toLocaleString()}（双葉町を除く））` },
    { name: "高齢化率", dev: Math.abs(ins.elderlyRate - ins.elderlyNat) / 15, text: `高齢化率${ins.elderlyRate.toFixed(1)}%（全国平均との差${ins.elderlyRate - ins.elderlyNat > 0 ? "+" : ""}${(ins.elderlyRate - ins.elderlyNat).toFixed(1)}ポイント、${ins.pref}平均${ins.elderlyPref.toFixed(1)}%）` },
    { name: "子ども割合", dev: Math.abs(ins.childRate - ins.childNat) / 8, text: `子ども割合${ins.childRate.toFixed(1)}%（全国平均との差${ins.childRate - ins.childNat > 0 ? "+" : ""}${(ins.childRate - ins.childNat).toFixed(1)}ポイント）` },
    ...(ins.financeIndex != null ? [{ name: "財政力指数", dev: Math.abs(ins.financeIndex - 0.49) / 0.75, text: `財政力指数${ins.financeIndex.toFixed(2)}（全国平均約0.49との差${ins.financeIndex - 0.49 > 0 ? "+" : ""}${(ins.financeIndex - 0.49).toFixed(2)}）` }] : []),
  ].sort((a, b) => b.dev - a.dev);
  const main = axes[0];
  const sub = axes[1];
  const reading = `${ins.short}で全国平均から最も離れているのは${main.text}です。次に離れている${sub.text}と組み合わせると、この街の読みどころは「${main.name}」だけでも「${sub.name}」だけでもなく、その重なり方にあります。下の棒は4つの軸を同じ物差しに置いたもので、右が全国平均より大きい側、左が小さい側です。`;

  return (
    <section
      style={{ background: "#fff", border: "1px solid #e5e7eb", borderLeft: "6px solid #d97706", borderRadius: 18, padding: 34, marginBottom: 40 }}
      aria-label={`${ins.short}の掛け合わせレンズ`}
    >
      <h2 style={{ fontSize: 26, fontWeight: 800, marginBottom: 12 }}>
        {ins.short}を掛け合わせで読む
      </h2>
      <p style={{ lineHeight: 2, color: "#374151", marginTop: 0 }}>{reading}</p>
      <div style={{ display: "grid", gap: 16, marginTop: 20 }}>
        {rows.map((r) => {
          const pct = Math.min(Math.abs(r.diff) / r.scale, 1) * 50;
          return (
            <div key={r.label}>
              <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8, fontSize: 14 }}>
                <strong style={{ color: "#111827" }}>{r.label}</strong>
                <span style={{ color: "#374151" }}>
                  {r.value} <span style={{ color: "#6b7280" }}>（{r.note}）</span>
                </span>
              </div>
              <div aria-hidden="true" style={{ position: "relative", height: 10, background: "#f3f4f6", borderRadius: 999, marginTop: 8 }}>
                <div style={{ position: "absolute", left: "50%", top: -2, bottom: -2, width: 2, background: "#9ca3af" }} />
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    bottom: 0,
                    borderRadius: 999,
                    background: r.diff >= 0 ? "#2563eb" : "#d97706",
                    left: r.diff >= 0 ? "50%" : `${50 - pct}%`,
                    width: `${Math.max(pct, 1.5)}%`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <p style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.9, marginTop: 18 }}>
        中央の線は全国平均（人口の動きだけは増減ゼロ）です。
        財政力指数の平均約0.49は、指数のある団体の平均です。
      </p>
    </section>
  );
}
