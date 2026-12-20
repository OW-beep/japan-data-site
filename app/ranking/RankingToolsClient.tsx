"use client";

/**
 * ランキング道具化のクライアント部分(v51)。
 * 初期表示では何も取得せず、「開く」を押したときに静的JSON
 * (/ranking/data/<slug>.json)を1回だけ取得して、検索・絞り込み・
 * 並び替え・絞り込み結果のCSV保存をブラウザ内で行う。
 * 全件CSVは静的ファイルへのリンクなので JS なしでも使える。
 */
import { useMemo, useState } from "react";
import type { RankingToolData, RankingToolRow } from "@/lib/rankingData";

const POP_BANDS = [
  { label: "人口規模:すべて", min: 0, max: Infinity },
  { label: "人口5,000人未満", min: 0, max: 5_000 },
  { label: "人口5,000〜2万人未満", min: 5_000, max: 20_000 },
  { label: "人口2万〜10万人未満", min: 20_000, max: 100_000 },
  { label: "人口10万人以上", min: 100_000, max: Infinity },
] as const;

const MAX_RENDER = 200;

function prefectureOf(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name;
}

export default function RankingToolsClient({
  dataSlug,
  metricName,
  unit,
  digits,
  scope,
  coverage,
  totalCount,
}: {
  dataSlug: string;
  metricName: string;
  unit: string;
  digits: number;
  scope?: string;
  coverage: "all" | "top100";
  totalCount: number;
}) {
  const [data, setData] = useState<RankingToolData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [pref, setPref] = useState("");
  const [band, setBand] = useState(0);
  const [sort, setSort] = useState<"rank" | "valueAsc" | "valueDesc" | "popDesc">("rank");

  const open = async () => {
    if (data || loading) return;
    setLoading(true);
    setError(false);
    try {
      const res = await fetch(`/ranking/data/${dataSlug}.json`);
      if (!res.ok) throw new Error(String(res.status));
      setData((await res.json()) as RankingToolData);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const prefectures = useMemo(() => {
    if (!data) return [];
    return [...new Set(data.rows.map((r) => prefectureOf(r.name)))].sort((a, b) =>
      a.localeCompare(b, "ja")
    );
  }, [data]);

  const hasPopulation = useMemo(
    () => !!data && data.rows.some((r) => r.population > 0),
    [data]
  );

  const filtered = useMemo(() => {
    if (!data) return [];
    const kw = keyword.trim();
    const b = POP_BANDS[band];
    const rows = data.rows.filter(
      (r) =>
        (!kw || r.name.includes(kw)) &&
        (!pref || prefectureOf(r.name) === pref) &&
        (!hasPopulation || band === 0 || (r.population >= b.min && r.population < b.max))
    );
    const byValue = (dir: 1 | -1) => (x: RankingToolRow, y: RankingToolRow) =>
      dir * ((x.value ?? -Infinity) - (y.value ?? -Infinity)) || x.rank - y.rank;
    switch (sort) {
      case "valueAsc":
        return [...rows].sort(byValue(1));
      case "valueDesc":
        return [...rows].sort(byValue(-1));
      case "popDesc":
        return [...rows].sort((x, y) => y.population - x.population || x.rank - y.rank);
      default:
        return rows;
    }
  }, [data, keyword, pref, band, sort, hasPopulation]);

  const downloadFiltered = () => {
    const header = ["順位", "自治体", "人口", unit ? `${metricName}(${unit})` : metricName];
    const esc = (v: string | number) => {
      const s = String(v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const lines = [header.map(esc).join(",")];
    for (const r of filtered) {
      lines.push(
        [r.rank, r.name, r.population > 0 ? r.population : "", r.value == null ? "" : r.value]
          .map(esc)
          .join(",")
      );
    }
    const blob = new Blob(["\uFEFF" + lines.join("\r\n") + "\r\n"], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${dataSlug}-filtered.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const fmt = (v: number) =>
    v.toLocaleString(undefined, {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });

  return (
    <section
      aria-label={`${metricName}の全件検索とCSVダウンロード`}
      style={{
        marginTop: 36,
        border: "1px solid #dbeafe",
        borderRadius: 12,
        padding: "16px 18px",
        background: "#f8fbff",
      }}
    >
      <h2 style={{ fontSize: 18, margin: "0 0 8px" }}>
        {coverage === "all" ? "全件" : "上位100件"}を検索・絞り込み・CSVで使う
      </h2>
      <p style={{ fontSize: 14, lineHeight: 1.8, color: "#374151", margin: "0 0 12px" }}>
        このランキングの対象{scope ? `(${scope})` : ""}は{totalCount.toLocaleString()}件です。
        上の順位表は上位の抜粋ですが、ここでは
        {coverage === "all" ? "全件" : "上位100件"}
        から自治体名で探したり、都道府県や人口規模で絞ったりできます。
        自分の条件で並べ替えたい場合はCSVをダウンロードしてください。
      </p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {!data && (
          <button type="button" onClick={open} disabled={loading} style={buttonStyle}>
            {loading ? "読み込み中…" : "検索・絞り込みを開く"}
          </button>
        )}
        <a href={`/ranking/data/${dataSlug}.csv`} download style={linkButtonStyle}>
          {coverage === "all" ? "全件" : "上位100件"}CSVをダウンロード
        </a>
      </div>
      {error && (
        <p style={{ fontSize: 14, color: "#b91c1c" }}>
          データの読み込みに失敗しました。CSVダウンロードはそのまま使えます。
        </p>
      )}
      {data && (
        <div style={{ marginTop: 14 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
            <input
              type="search"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="自治体名で検索(例:横浜)"
              aria-label="自治体名で検索"
              style={inputStyle}
            />
            <select
              value={pref}
              onChange={(e) => setPref(e.target.value)}
              aria-label="都道府県で絞り込み"
              style={inputStyle}
            >
              <option value="">都道府県:すべて</option>
              {prefectures.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            {hasPopulation && (
              <select
                value={band}
                onChange={(e) => setBand(Number(e.target.value))}
                aria-label="人口規模で絞り込み"
                style={inputStyle}
              >
                {POP_BANDS.map((b, i) => (
                  <option key={b.label} value={i}>
                    {b.label}
                  </option>
                ))}
              </select>
            )}
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              aria-label="並び順"
              style={inputStyle}
            >
              <option value="rank">順位順</option>
              <option value="valueDesc">値の大きい順</option>
              <option value="valueAsc">値の小さい順</option>
              {hasPopulation && <option value="popDesc">人口の多い順</option>}
            </select>
            <button type="button" onClick={downloadFiltered} style={buttonStyle}>
              絞り込み結果をCSV保存({filtered.length.toLocaleString()}件)
            </button>
          </div>
          <p style={{ fontSize: 13, color: "#6b7280", margin: "0 0 8px" }}>
            {filtered.length.toLocaleString()}件が条件に合いました
            {filtered.length > MAX_RENDER
              ? `(表は先頭${MAX_RENDER}件まで表示。残りはCSVで確認できます)`
              : ""}
            。
          </p>
          <div style={{ overflowX: "auto", maxHeight: 480, overflowY: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead>
                <tr>
                  <th style={thStyle}>順位</th>
                  <th style={{ ...thStyle, textAlign: "left" }}>自治体</th>
                  {hasPopulation && <th style={{ ...thStyle, textAlign: "right" }}>人口</th>}
                  <th style={{ ...thStyle, textAlign: "right" }}>
                    {metricName}
                    {unit ? `(${unit})` : ""}
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, MAX_RENDER).map((r) => (
                  <tr key={`${r.rank}-${r.name}`}>
                    <td style={tdStyle}>{r.rank}</td>
                    <td style={{ ...tdStyle, textAlign: "left", fontWeight: 600 }}>{r.name}</td>
                    {hasPopulation && (
                      <td style={{ ...tdStyle, textAlign: "right" }}>
                        {r.population > 0 ? r.population.toLocaleString() : "—"}
                      </td>
                    )}
                    <td style={{ ...tdStyle, textAlign: "right" }}>
                      {r.value == null ? "非公表" : fmt(r.value)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

const buttonStyle: React.CSSProperties = {
  padding: "8px 14px",
  borderRadius: 8,
  border: "1px solid #2563eb",
  background: "#2563eb",
  color: "#fff",
  fontWeight: 700,
  fontSize: 14,
  cursor: "pointer",
};
const linkButtonStyle: React.CSSProperties = {
  ...buttonStyle,
  background: "#fff",
  color: "#1d4ed8",
  textDecoration: "none",
  display: "inline-block",
};
const inputStyle: React.CSSProperties = {
  padding: "8px 10px",
  borderRadius: 8,
  border: "1px solid #d1d5db",
  fontSize: 14,
  background: "#fff",
};
const thStyle: React.CSSProperties = {
  padding: "8px 10px",
  borderBottom: "2px solid #dbeafe",
  textAlign: "center",
  whiteSpace: "nowrap",
  background: "#eff6ff",
};
const tdStyle: React.CSSProperties = {
  padding: "7px 10px",
  borderBottom: "1px solid #eef2f7",
  textAlign: "center",
  fontVariantNumeric: "tabular-nums",
};
