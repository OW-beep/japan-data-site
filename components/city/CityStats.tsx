type Props = {
  city: {
    population: number;
    area?: number | null;
    populationDensity?: number | null;
    childPopulation?: number | null;
    agingRate?: number | null;
    birthRate?: number | null;
    financeIndex?: number | null;
  };
};

function financeComment(index: number | null | undefined) {
  if (index == null) return "-";

  // 財政力指数の全国平均は約0.49・中央値は約0.44(指数のある団体)。
  // 帯域ラベルはこの実態に合わせる(0.7〜0.9を「全国平均」とは呼ばない)。
  if (index >= 1.0) {
    return "★★★★★ 自立財政";
  }

  if (index >= 0.9) {
    return "★★★★☆ 財政力が高い";
  }

  if (index >= 0.7) {
    return "★★★☆☆ 全国平均を上回る";
  }

  if (index >= 0.5) {
    return "★★☆☆☆ 全国平均並み";
  }

  return "★☆☆☆☆ 全国平均を下回る";
}

export default function CityStats({ city }: Props) {

  const cards = [
    {
      title: "人口",
      value: city.population.toLocaleString() + " 人",
      sub: "2025年国勢調査",
      icon: "👥",
    },
    {
      title: "面積",
      value:
        city.area != null
          ? city.area.toLocaleString() + " km²"
          : "-",
      sub: "国土地理院公表値",
      icon: "🗺️",
    },
    {
      title: "人口密度",
      value:
        city.populationDensity != null
          ? city.populationDensity.toLocaleString() + " 人/km²"
          : "-",
      sub: "2025年人口÷面積",
      icon: "🏙️",
    },
    {
      title: "子ども人口",
      value:
        city.childPopulation != null
          ? city.childPopulation.toLocaleString() + " 人"
          : "-",
      sub: "2025年国勢調査（15歳未満）",
      icon: "👶",
    },
    {
      title: "高齢化率",
      value:
        city.agingRate != null
          ? city.agingRate.toFixed(1) + "%"
          : "-",
      sub: "2025年国勢調査",
      icon: "👴",
    },
    {
      title: "出生率",
      value:
        city.birthRate != null
          ? city.birthRate.toFixed(2)
          : "-",
      sub: "2018〜2022年の5年計（データのある1,683自治体）",
      icon: "🍼",
    },
    {
      title: "財政力指数",
      value:
        city.financeIndex != null
          ? city.financeIndex.toFixed(2)
          : "-",
      sub: `${financeComment(city.financeIndex)}（2022年度決算・3か年平均）`,
      icon: "💰",
    },
  ];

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
        基本データ
      </h2>

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit,minmax(220px,1fr))",
          gap: 20,
        }}
      >
        {cards.map((card) => (
          <div
            key={card.title}
            style={{
              background: "#fff",
              border: "1px solid #e5e7eb",
              borderRadius: 18,
              padding: 24,
            }}
          >
            <div
              style={{
                fontSize: 34,
                marginBottom: 14,
              }}
            >
              {card.icon}
            </div>

            <div
              style={{
                color: "#6b7280",
                marginBottom: 8,
                fontSize: 15,
              }}
            >
              {card.title}
            </div>

            <div
              style={{
                fontSize: 28,
                fontWeight: 800,
                color: "#111827",
                lineHeight: 1.3,
              }}
            >
              {card.value}
            </div>

            {card.sub && (
              <div
                style={{
                  marginTop: 8,
                  fontSize: 13,
                  color: "#6b7280",
                  lineHeight: 1.6,
                }}
              >
                {card.sub}
              </div>
            )}
          </div>
        ))}
      </div>
      {city.population < 5000 && city.birthRate != null && (
        <p style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.8, marginTop: 14 }}>
          ※人口が少ない自治体では、合計特殊出生率は少数の出生の増減で大きく振れやすく、
          順位も年ごとに動きやすい点にご注意ください。5年計の値であることも含め、
          細かな順位の差に意味を持たせすぎない読み方が必要です。
        </p>
      )}
    </section>
  );
}