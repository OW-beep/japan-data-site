import { getCityProfile } from "@/lib/cityProfile";

/**
 * 自治体の「プロフィール分析」。指標の組み合わせから判定したタイプと、
 * タイプに応じた考察、将来推計の読み解き、{p.short}で分布の両端に寄っている指標を出す。
 *
 * CityNarrative(人口と年齢構成の数字)が全自治体に同じ骨格で付くのに対し、
 * こちらはタイプ判定によって文章の中身そのものが自治体ごとに変わる。
 * 表示するのは index 対象(人口10万人以上)の自治体だけ(呼び出し側で制御)。
 * 船橋市は専用の深掘り(FunabashiDeepDive)があるため対象外。
 */
export default function CityProfileAnalysis({ code }: { code: string }) {
  const p = getCityProfile(code);
  if (!p) return null;

  return (
    <section
      style={{
        background: "#fff",
        border: "1px solid #e5e7eb",
        borderRadius: 18,
        padding: 34,
        marginBottom: 40,
      }}
    >
      <h2 style={{ fontSize: 26, fontWeight: 800, marginBottom: 18 }}>{p.short}は「{p.typeLabel}」型——判定の根拠</h2>

      <p style={{ lineHeight: 2, color: "#374151" }}>
        指標の組み合わせから見た{p.short}の主なタイプは
        <strong style={{ color: "#1d4ed8" }}>「{p.typeLabel}」</strong>
        です。
        {p.secondaryLabel && <>あわせて「{p.secondaryLabel}」の性格も持ちます。</>}
        人口の動き、昼と夜の人口、産業や医療の集積といった数字の出方から判定しています。
      </p>

      {p.paragraphs.map((t, i) => (
        <p key={i} style={{ lineHeight: 2, color: "#374151" }}>
          {t}
        </p>
      ))}

      {p.future && (
        <>
          <h3 style={{ fontSize: 19, fontWeight: 800, margin: "22px 0 10px" }}>
            {p.short}の将来推計の軌道{p.futureClass ? `(軌道: ${p.futureClass})` : ""}
          </h3>
          <p style={{ lineHeight: 2, color: "#374151" }}>{p.future}</p>
        </>
      )}

      {p.notes.length > 0 && (
        <>
          <h3 style={{ fontSize: 19, fontWeight: 800, margin: "22px 0 10px" }}>{p.short}で分布の両端に寄っている指標</h3>
          <ul style={{ lineHeight: 2, color: "#374151", paddingLeft: 22, margin: 0 }}>
            {p.notes.map((note) => (
              <li key={note.label} style={{ marginBottom: 8 }}>
                <strong>{note.label}:</strong>
                {note.text}
              </li>
            ))}
          </ul>
        </>
      )}

      <p style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.9, marginTop: 18 }}>
        タイプ判定は人口の動き・昼夜の人口・産業や医療の集積の組み合わせによるもので、
        地域事情のすべては反映しません。将来推計は国立社会保障・人口問題研究所
        （令和2年国勢調査基準）の見通しです。
        {p.dataNotes.length > 0 && <>指標の基準年: {p.dataNotes.join(" ")}</>}
      </p>
    </section>
  );
}
