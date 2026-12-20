import type { ReactNode } from "react";

/**
 * 海外読者向けの文脈ボックス(v50)。
 * 英語ページは代表10本に絞り(index対象)、各ページに日本の自治体制度の
 * 前提と、海外の読者が自国と比べるための軸を明示する。
 * 残りの英語ページは noindex,follow とし、/en の一覧には載せない(v52)。
 */
export default function OverseasContext({ children }: { children: ReactNode }) {
  return (
    <section
      aria-label="Context for international readers"
      style={{
        marginTop: 40,
        border: "1px solid #e5e7eb",
        borderRadius: 12,
        padding: "18px 20px",
        background: "#f8fafc",
        lineHeight: 1.85,
        color: "#374151",
        fontSize: 15,
      }}
    >
      <h2 style={{ fontSize: 19, margin: "0 0 8px", color: "#111827" }}>
        Context for international readers
      </h2>
      {children}
      <p style={{ margin: "10px 0 0" }}>
        A note on the units: Japan has 47 prefectures and 1,741 municipalities
        (cities, towns and villages, plus Tokyo&rsquo;s 23 special wards, which
        are municipalities in their own right). Municipalities — not the
        national government — run most resident-facing services, which is why
        town-by-town differences in Japan are often larger than international
        readers expect.
      </p>
    </section>
  );
}
