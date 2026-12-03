import Link from "next/link";

/**
 * 財政クラスタの記事末尾に出す、自治体調査レポート(/reports)への案内。
 *
 * /reports は検索での表示がほぼ無い(2026-12-03分析: 表示27回・クリック0)ため、
 * 既に評価されている財政系の記事から文脈に合う導線を作る目的。
 * 対象は財政・財政健全度に直接関係する記事だけに絞る(全記事への一律表示はしない)。
 */
const TARGET_SLUGS = new Set([
  "fiscal-health-composite",
  "fund-per-capita-analysis",
  "finance-population-cross-analysis",
  "debt-service-ratio-analysis",
  "balance-ratio-analysis",
  "aging-finance",
  "tax-composition",
]);

export default function ReportsCTA({ slug }: { slug: string }) {
  if (!TARGET_SLUGS.has(slug)) return null;

  return (
    <section
      style={{
        marginTop: 36,
        padding: "20px 22px",
        background: "var(--surface)",
        border: "1px solid var(--line)",
        borderLeft: "4px solid var(--indigo)",
      }}
    >
      <h2 style={{ fontSize: 19, fontWeight: 800, margin: "0 0 10px" }}>
        📋 気になる自治体を、1冊にまとめた「自治体調査レポート」
      </h2>
      <p style={{ lineHeight: 1.9, color: "#374151", margin: "0 0 12px" }}>
        この記事で扱った財政の数字は、1つの自治体について見ると
        人口・産業・医療・住宅や2050年までの将来試算とあわせて読むことで、
        その街の「現在地と伸びしろ」が立体的に見えてきます。
        当サイトでは、全1,740自治体を同一基準で診断した
        全17ページ前後のPDFレポート(単体1,980円・税込から)を用意しています。
        泊村・夕張市・横浜市・つくば市・青ヶ島村の5件は、
        無料サンプルを全文公開中です。
      </p>
      <Link
        prefetch={false}
        href="/reports"
        style={{
          display: "inline-block",
          padding: "10px 18px",
          background: "var(--indigo)",
          color: "#fff",
          textDecoration: "none",
          fontWeight: 700,
          fontSize: 14,
        }}
      >
        レポートの詳細と無料サンプルを見る →
      </Link>
    </section>
  );
}
