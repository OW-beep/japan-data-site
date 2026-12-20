/**
 * データ年次バッジ(v51)。
 *
 * 主要ページの冒頭近くに、データの「対象年・公表日・取得日・改訂日」を
 * 統一フォーマットで小さく表示する。既存の ArticleDataNote
 * (出典・母数・欠測・限界の詳述)や DataAsOf(データ更新日の1行)を
 * 置き換えるものではなく、年次の所在を一目で分かるようにする補助表示。
 *
 * 渡された項目だけを表示する。公表日・取得日・改訂日が分からない場合は
 * 渡さないこと(推測で日付を書かない)。日付は "2026-12-17" 形式で渡すと
 * 「2026年12月17日」と表示し、それ以外の文字列はそのまま表示する
 * (「令和6年度末」などの対象年の表記用)。
 *
 * 使用例:
 *   <DataYearBadge
 *     dataYear="基金残高は令和6年度末、人口は令和7年国勢調査"
 *     fetchedAt="2026-12-17"
 *     revisedAt="2026-12-17"
 *   />
 */
export type DataYearBadgeProps = {
  /** データの対象年・時点(例: "令和7年国勢調査") */
  dataYear: string;
  /** 原典の公表日(分かる場合のみ) */
  publishedAt?: string;
  /** 当サイトが原典を取得した日(分かる場合のみ) */
  fetchedAt?: string;
  /** 当サイトが記事・数値を改訂した日(改訂した場合のみ) */
  revisedAt?: string;
  /** 出典の短い表記(任意) */
  source?: string;
  lang?: "ja" | "en";
};

const LABELS = {
  ja: {
    dataYear: "データ年次",
    publishedAt: "公表日",
    fetchedAt: "取得日",
    revisedAt: "改訂日",
    source: "出典",
  },
  en: {
    dataYear: "Data as of",
    publishedAt: "Published",
    fetchedAt: "Retrieved",
    revisedAt: "Revised",
    source: "Source",
  },
} as const;

function formatDate(value: string, lang: "ja" | "en"): string {
  const m = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return value;
  const [, y, mo, d] = m;
  return lang === "ja"
    ? `${y}年${Number(mo)}月${Number(d)}日`
    : `${y}-${mo}-${d}`;
}

export default function DataYearBadge({
  dataYear,
  publishedAt,
  fetchedAt,
  revisedAt,
  source,
  lang = "ja",
}: DataYearBadgeProps) {
  const labels = LABELS[lang];
  const items: [string, string][] = [[labels.dataYear, dataYear]];
  if (source) items.push([labels.source, source]);
  if (publishedAt) items.push([labels.publishedAt, formatDate(publishedAt, lang)]);
  if (fetchedAt) items.push([labels.fetchedAt, formatDate(fetchedAt, lang)]);
  if (revisedAt) items.push([labels.revisedAt, formatDate(revisedAt, lang)]);

  return (
    <p
      aria-label={lang === "ja" ? "データの年次" : "Data vintage"}
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "4px 14px",
        fontSize: 12.5,
        color: "#4b5563",
        background: "#f8fafc",
        border: "1px solid #e5e7eb",
        borderRadius: 8,
        padding: "7px 12px",
        margin: "0 0 20px",
        lineHeight: 1.7,
      }}
    >
      {items.map(([k, v]) => (
        <span key={k}>
          <strong style={{ color: "#374151" }}>{k}:</strong> {v}
        </span>
      ))}
    </p>
  );
}
