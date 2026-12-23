import { getCityUniqueInsight } from "@/lib/cityUniqueInsight";

/**
 * その自治体だけの読み解き(v49)。
 *
 * CityNarrative(人口・年齢構成の順位)や CityProfileAnalysis(タイプ判定)が
 * 扱っていない第2層の指標について、人口10万人以上の同規模自治体の中で
 * どれだけ外れているか、県人口に占める割合、人口の近い自治体との差から
 * 固有の考察を出す。材料(突出する指標の組み合わせ)が自治体ごとに変わるため、
 * 同じ文型の繰り返しにならない。表示は index 対象の自治体だけ(呼び出し側で制御)。
 */
export default function CityUniqueInsight({ code }: { code: string }) {
  const u = getCityUniqueInsight(code);
  if (!u) return null;

  return (
    <section
      style={{
        background: "#f8fafc",
        border: "1px solid #e5e7eb",
        borderLeft: "6px solid #2563eb",
        borderRadius: 18,
        padding: 34,
        marginBottom: 40,
      }}
      aria-label={`${u.short}だけの読み解き`}
    >
      <h2 style={{ fontSize: 26, fontWeight: 800, marginBottom: 18 }}>
        {u.short}だけの読み解き
      </h2>

      <p style={{ lineHeight: 2, color: "#374151" }}>{u.lead}</p>

      {u.sections.map((s) => (
        <div key={s.heading}>
          <h3 style={{ fontSize: 19, fontWeight: 800, margin: "22px 0 10px" }}>{s.heading}</h3>
          <p style={{ lineHeight: 2, color: "#374151" }}>{s.text}</p>
        </div>
      ))}

      <p style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.9, marginTop: 18 }}>
        上の見出しは、{u.short}で同規模自治体（人口10万人以上）の分布から
        最も外れていた指標です。「推察」と書いた部分は統計からの読み解きで、
        確定した原因ではありません。人口の近い自治体は地理的な隣ではなく
        規模が最も近い自治体です。基準年は指標ごとに異なります
        （人口は令和7年国勢調査、施設・産業・財政は各統計の公表年。
        住民1人あたり教育費・人口10万人あたり歯科医師数など人口で割る
        指標は、分子の統計年次に合わせ2020年国勢調査人口で割っています。
        プロフィール分析の医師数は2025年人口割りで、基準が異なります）。
      </p>
    </section>
  );
}
