import Link from "next/link";

/**
 * 無料サンプルレポートがある5自治体のページにだけ出す案内ブロック。
 *
 * /reports は検索での表示がほぼ無い(2026-12-03分析: 表示27回・クリック0)ため、
 * 対象自治体自身のページから「その街のレポート」として文脈に合う導線を作る。
 * サンプルが無い自治体には何も表示しない。
 */
const SAMPLES: Record<string, { pdf: string; note: string }> = {
  "01403": {
    pdf: "/reports/tomari-mura_fiscal-health-report_sample.pdf",
    note: "財政力指数1.49、財政健全度は全国2位。「豊かさと縮小の同居」を2050年試算まで診断したサンプルです。",
  },
  "01209": {
    pdf: "/reports/yubari-shi_fiscal-health-report_sample.pdf",
    note: "課題の大きさを正確に測り、財政の立て直しに向けた論点を整理したサンプルです。",
  },
  "14100": {
    pdf: "/reports/yokohama-shi_municipal-report_sample.pdf",
    note: "人口375万人、日本最大の市にも順位と診断を付けたサンプルです。子育て世代吸引力は171位でした。",
  },
  "08220": {
    pdf: "/reports/tsukuba-shi_municipal-report_sample.pdf",
    note: "人口+11.2%の急成長都市について、「成長の先」まで診断したサンプルです。",
  },
  "13402": {
    pdf: "/reports/aogashima-mura_municipal-report_sample.pdf",
    note: "人口168人、日本最小の自治体。医師は1人でも子育て世代吸引力は72位という意外性まで診断したサンプルです。",
  },
};

export default function CityReportSample({
  code,
  cityName,
}: {
  code: string;
  cityName: string;
}) {
  const s = SAMPLES[code];
  if (!s) return null;

  return (
    <section
      style={{
        margin: "36px 0",
        padding: "20px 22px",
        background: "#eff6ff",
        border: "1px solid #bfdbfe",
        borderRadius: 12,
      }}
    >
      <h2 style={{ fontSize: 20, fontWeight: 800, margin: "0 0 10px" }}>
        📋 {cityName}の調査レポート(無料サンプル公開中)
      </h2>
      <p style={{ lineHeight: 1.9, color: "#374151", margin: "0 0 14px" }}>
        このページの数字を、財政・人口・産業・医療・住宅と2050年までの
        将来試算まで1冊にまとめた「自治体調査レポート」では、
        {s.note}
        全17ページ前後のPDFを無料で全文公開しています。
      </p>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <a
          href={s.pdf}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "inline-block",
            padding: "10px 18px",
            background: "#1d4ed8",
            color: "#fff",
            textDecoration: "none",
            fontWeight: 700,
            fontSize: 14,
            borderRadius: 8,
          }}
        >
          PDFサンプルを見る(無料)
        </a>
        <Link
          prefetch={false}
          href="/reports"
          style={{
            display: "inline-block",
            padding: "10px 18px",
            background: "#fff",
            color: "#1d4ed8",
            border: "1px solid #1d4ed8",
            textDecoration: "none",
            fontWeight: 700,
            fontSize: 14,
            borderRadius: 8,
          }}
        >
          レポートの詳細・料金を見る →
        </Link>
      </div>
    </section>
  );
}
