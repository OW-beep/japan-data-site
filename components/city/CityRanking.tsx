type RankItem = {
  label: string;
  value: string;
};

type Props = {
  national: RankItem[];
  prefecture: RankItem[];
};

export default function CityRanking({
  national,
  prefecture,
}: Props) {
  return (
    <section
      style={{
        marginBottom: 40,
      }}
    >
      <h2
        style={{
          fontSize: 30,
          fontWeight: 800,
          marginBottom: 24,
        }}
      >
        全国・都道府県順位
      </h2>

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit,minmax(320px,1fr))",
          gap: 24,
        }}
      >
        <RankingCard
          title="🇯🇵 全国順位"
          items={national}
        />

        <RankingCard
          title="📍 都道府県順位"
          items={prefecture}
        />
      </div>

      <p style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.8, marginTop: 14 }}>
        ※順位の右の数字は、その指標のデータがある自治体数（母数）です。指標ごとに母数が異なります
        （出生率・財政力指数など）。同点の自治体は同順位とし、順位付けは表示用に丸める前の値で行っています。
        「子ども人口（人数）」は15歳未満人口の人数での順位です。人口に占める割合での順位は
        「子ども人口割合」として、本文の「数字で読む」や「ひと目で分かる全国ポジション」で示しており、
        人数での順位とは異なります。
      </p>
    </section>
  );
}

function RankingCard({
  title,
  items,
}: {
  title: string;
  items: RankItem[];
}) {
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #e5e7eb",
        borderRadius: 18,
        padding: 26,
      }}
    >
      <h3
        style={{
          fontSize: 22,
          fontWeight: 700,
          marginBottom: 18,
        }}
      >
        {title}
      </h3>

      {items.map((item) => (
        <div
          key={item.label}
          style={{
            display: "flex",
            justifyContent: "space-between",
            padding: "14px 0",
            borderBottom: "1px solid #f3f4f6",
          }}
        >
          <span>{item.label}</span>

          <strong
            style={{
              color: "#2563eb",
            }}
          >
            {item.value}
          </strong>
        </div>
      ))}
    </div>
  );
}