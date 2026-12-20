import { ARTICLE_DATA_NOTES } from "./articleDataNotes";

/**
 * 全記事共通の「データの読み方」表示。
 * 出典・対象年・母数・欠測/除外・限界・次に確認することを、
 * 記事冒頭近くに統一フォーマットで出す。値は lib/articleDataNotes.ts に
 * 記事ごとの実際の出典・年・母数を書く(一律の空文句にしない)。
 * 既存の ArticleLayout の dataNote(データ更新日の代わりに出す短文)はそのまま残し、
 * ここでは不足していた母数・欠測・限界・次の確認を補う。
 */
export default function ArticleDataNote({ slug }: { slug: string }) {
  const d = ARTICLE_DATA_NOTES[slug];
  if (!d) return null;
  const rows: [string, string][] = [
    ["出典", d.source],
    ["対象年", d.years],
    ["母数", d.mother],
    ["欠測・除外", d.missing],
    ["限界", d.limits],
    ["次に確認すること", d.next],
  ];
  return (
    <section
      aria-label="この記事のデータの読み方"
      style={{
        background: "#f8fafc",
        border: "1px solid #e5e7eb",
        borderLeft: "4px solid #64748b",
        borderRadius: 12,
        padding: "14px 18px",
        marginBottom: 20,
        lineHeight: 1.8,
      }}
    >
      <h2 style={{ fontSize: 15, fontWeight: 800, margin: "0 0 8px" }}>
        この記事のデータの読み方
      </h2>
      <dl style={{ margin: 0, fontSize: 13.5, color: "#374151" }}>
        {rows.map(([k, v]) => (
          <div key={k} style={{ display: "flex", gap: 10, marginBottom: 4 }}>
            <dt style={{ fontWeight: 700, minWidth: 104, flexShrink: 0 }}>{k}</dt>
            <dd style={{ margin: 0 }}>{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
