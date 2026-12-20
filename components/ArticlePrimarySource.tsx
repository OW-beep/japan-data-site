/**
 * 記事向けの一次情報引用ブロック(v53)。
 * 自治体の公式計画・公式案内から短く引用し、引用と編集部の解釈を分けて示す。
 * 実績の主張ではなく、読者が公式資料で確かめる入口として置く。
 */
export default function ArticlePrimarySource({
  source,
  quote,
  href,
  reading,
}: {
  source: string;
  quote: string;
  href: string;
  reading: string;
}) {
  return (
    <section
      style={{
        margin: "32px 0",
        padding: "18px 20px",
        background: "var(--surface)",
        border: "1px solid var(--line)",
        borderLeft: "4px solid var(--ochre)",
        lineHeight: 1.9,
        fontSize: 15,
      }}
    >
      <h2 style={{ fontSize: 19, fontWeight: 800, margin: "0 0 10px" }}>
        公式資料で確かめる
      </h2>
      <blockquote style={{ margin: "0 0 10px", color: "var(--ink)" }}>
        「{quote}」
      </blockquote>
      <p style={{ margin: "0 0 10px", fontSize: 13, color: "var(--muted)" }}>
        出典:{" "}
        <a href={href} target="_blank" rel="noopener noreferrer" style={{ color: "var(--indigo)" }}>
          {source}
        </a>
        (2026-12-17確認)
      </p>
      <p style={{ margin: 0 }}>{reading}</p>
    </section>
  );
}
