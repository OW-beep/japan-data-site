import type { Metadata } from "next";
import { PopulationClusterNav } from "../ClusterNav";
import Link from "next/link";

import MetricBox from "../../../components/MetricBox";
import AdSense from "../../../components/AdSense";
import RankingJsonLd from "../../../components/RankingJsonLd";
import RankingEditorial from "../../../components/ranking/RankingEditorial";
import RankingCommentary from "../../../components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import DataAsOf from "../../../components/DataAsOf";
import JsonLd from "../../../components/JsonLd";
import CompareCTA from "../../../components/CompareCTA";
import AffiliateSlot from "../../../components/AffiliateSlot";
import { dataSources } from "../../../lib/dataSources";
import { getCities2025, getMunicipalities2025 } from "../../../lib/city2025";
import type { City } from "../../../lib/City";
import {
  isDesignatedCity,
  normalizeCityName as normalize,
} from "../../../lib/designatedCities";
import { withTop1 } from "@/lib/rankingMeta";

const baseMetadata: Metadata = {
  alternates: { canonical: "/ranking/large-cities" },
  // v52: 人口ランキングの完全な部分集合(34自治体すべてが上位100内)のため、検索の入口は人口ランキングに集約しnoindex(follow維持)。一覧・道具は残す。
  robots: { index: false, follow: true },
  title: "人口50万人以上の都市ランキング【2025年】全国34自治体を人口順に一覧",
  description:
    "人口50万人以上の都市は全国に34自治体(2025年国勢調査)。100万人以上・70万人台〜90万人台・50万人台〜60万人台の3区分で、政令指定都市・中核市などの人口・面積・人口密度・高齢化率を一覧で比較できます。",
};

export function generateMetadata() {
  return withTop1("large-cities", baseMetadata);
}

const THRESHOLD = 500_000;

type Kind = "政令指定都市" | "特別区" | "その他の市";

type Row = City & { kind: Kind };

function kindOf(name: string): Kind {
  const n = normalize(name);
  if (isDesignatedCity(n)) return "政令指定都市";
  if (n.startsWith("東京都 ") && n.endsWith("区")) return "特別区";
  return "その他の市";
}

function agingRate(c: City): string {
  if (c.elderlyPopulation == null || c.population <= 0) return "―";
  return `${((c.elderlyPopulation / c.population) * 100).toFixed(1)}%`;
}

export default function LargeCitiesRankingPage() {
  const all = getMunicipalities2025();

  const ranking: Row[] = all
    .filter((c) => c.population >= THRESHOLD)
    .sort((a, b) => b.population - a.population)
    .map((c) => ({ ...c, kind: kindOf(c.name) }));

  if (ranking.length === 0) {
    return null;
  }

  const rankOf = new Map(ranking.map((c, i) => [c.code, i + 1]));

  const band100 = ranking.filter((c) => c.population >= 1_000_000);
  const band70 = ranking.filter(
    (c) => c.population >= 700_000 && c.population < 1_000_000
  );
  const band50 = ranking.filter(
    (c) => c.population >= 500_000 && c.population < 700_000
  );

  const designated = ranking.filter((c) => c.kind === "政令指定都市");
  const wards = ranking.filter((c) => c.kind === "特別区");
  const others = ranking.filter((c) => c.kind === "その他の市");

  const nationalTotal = all.reduce((s, c) => s + c.population, 0);
  const rankingTotal = ranking.reduce((s, c) => s + c.population, 0);

  // 東京都特別区部は23区の合計値なので、ランキングには入れず参考として示す
  const tokyo23 = getCities2025().find(
    (c) => normalize(c.name) === "東京都 特別区部"
  );

  const last = ranking[ranking.length - 1];

  const bands: { id: string; title: string; rows: Row[] }[] = [
    { id: "band100", title: "人口100万人以上の都市", rows: band100 },
    { id: "band70", title: "人口70万人台〜90万人台の都市", rows: band70 },
    { id: "band50", title: "人口50万人台〜60万人台の都市", rows: band50 },
  ];

  const top5Designated = designated
    .slice(0, 5)
    .map((c) => `${rankOfDesignated(designated, c)}位${c.name.split(" ").pop()}(${c.population.toLocaleString()}人)`)
    .join("、");

  const faq = [
    {
      q: "人口50万人以上の都市はいくつありますか？",
      a: `${ranking.length}自治体です(東京都の特別区は1区ずつ数え、特別区部の合計値は含めていません)。内訳は政令指定都市${designated.length}市、特別区${wards.length}区、その他の市${others.length}市です。`,
    },
    {
      q: "政令指定都市を人口の多い順に教えてください。",
      a:
        designated.length > 0
          ? `上位は${top5Designated}です。政令指定都市${designated.length}市すべての人口はこのページの表で確認できます。`
          : "このページの表で政令指定都市の人口を確認できます。",
    },
    {
      q: "人口50万人以上でも政令指定都市ではない都市はありますか？",
      a:
        others.length > 0
          ? `あります。このランキングでは${others.map((c) => c.name.split(" ").pop()).join("、")}が該当します。政令指定都市の法律上の要件は人口50万人以上ですが、指定は人口だけで決まるわけではありません。`
          : "このランキングの対象では、人口50万人以上で政令指定都市ではない市はありません。",
    },
    {
      q: "「12大都市」「15大都市」とはどの都市のことですか？",
      a: "「○大都市」という呼び方に法律上の定義はなく、統計や時期によって対象となる都市が異なります。このページでは呼び方にかかわらず、人口50万人以上の自治体を人口順に一覧にしています。",
    },
    {
      q: "人口100万人以上の都市だけを知りたいです。",
      a: "人口100万人以上の都市は、このページの「人口100万人以上の都市」の表、または専用の一覧記事で確認できます。",
    },
  ];

  return (
    <main
      style={{
        maxWidth: 980,
        margin: "0 auto",
        padding: "28px 24px",
      }}
    >
      <RankingJsonLd path="/ranking/large-cities" title="人口50万人以上の都市ランキング" items={ranking} />
      <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 10 }}>
        🏙️ 人口50万人以上の都市ランキング
      </h1>

      <DataAsOf text="人口・高齢化率:令和7年国勢調査(確定値)、面積:令和8年(国土地理院)" />

      <p style={{ lineHeight: 1.9, color: "#374151" }}>
        人口50万人以上の自治体は全国で{ranking.length}あります。人口100万人以上
        {band100.length}、70万人台〜90万人台{band70.length}、50万人台〜60万人台
        {band50.length}の3つに分けて、人口・面積・人口密度・高齢化率を人口順に
        並べました。
      </p>

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial-role */}このページの役割は、人口50万人以上の都市だけを取り出して、面積・人口密度・高齢化率とあわせて比べることです。全自治体の順位は人口ランキング、少ない側は人口が少ない自治体ランキング、市に限った小さい順は人口が少ない市ランキングが担います。30万人以上の市の一覧は別ページにありますが、検索の入口はこのページと人口ランキングに集約しています。</p>

        <p style={{ margin: "0 0 10px" }}>
          50万人というラインは、政令指定都市の人口要件の目安でもあります。顔ぶれは
          政令指定都市と東京都の特別区が中心で、最も小さいのは宇都宮市(511,237人)です。
          県庁所在地や中核市クラスがぎりぎりで食い込んでいるのがこの規模の特徴で、
          「大都市」と呼ばれる範囲の下限と言えます。
        </p>
        <p style={{ margin: 0 }}>
          50万人まであと少しの都市もあります。松山市(497,067人)・松戸市(496,374人)・
          市川市(494,354人)は1万人未満の差で、このページではなく
          <Link prefetch={false} href="/ranking/mid-cities" style={{ color: "#2563eb", textDecoration: "underline" }}>
            人口30万人以上の都市ランキング
          </Link>
          に収録しています。100万人以上の都市だけを詳しく見たい方は
          <Link prefetch={false} href="/articles/million-cities" style={{ color: "#2563eb", textDecoration: "underline" }}>
            100万人都市一覧
          </Link>
          をご覧ください(いずれも2025年国勢調査)。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}対象は全国34自治体で、顔ぶれは政令指定都市と東京都の特別区が中心、最も小さいのは宇都宮市511,237人です。100万人以上の市は11あり、上位は横浜市・大阪市・名古屋市といった大都市圏の中核です。一方、50万人台の都市は県庁所在地や中核市クラスが中心で、同じ「大都市」でも、広域の中心としての役割や産業構成は大きく異なります。人口順の表に面積・密度・高齢化率を併記しているのは、規模だけでなく街の性格の違いを見比べるためです。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}大都市への移住や転勤を考える読者には、人口の多さよりも「生活圏の完結度」が実感に近い論点になります。政令指定都市は区役所を持つ分権的な行政で、住む区によって利便性が変わります。県庁所在地クラスでは、市全体が一つの生活圏として機能しやすい面があります。また、人口が増えている都市と減っている都市では、住宅開発や公共交通の将来像も異なります。2020年からの増減とあわせて見ることで、規模の順位に「方向性」が加わります。松山市497,067人、松戸市496,374人、市川市494,354人のように、50万人まであと少しの都市はこのページの対象外である点もご注意ください。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}出典は令和7年国勢調査（確定値）の人口・高齢化率と、国土地理院「全国都道府県市区町村別面積調」の面積です。対象は人口50万人以上の市・特別区で、政令指定都市の区と、23区を合計した特別区部は順位から除外しています。国勢調査は5年に1度のため、直近の転入動向は反映されていません。政令指定都市の区分は作成時点のものです。34自治体という母数は小さいため、順位の細かな上下よりも、100万人以上・70〜90万人台・50〜60万人台という規模の区分で捉えるのが、このページの使い方として適切です。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial-extra */}大都市同士の比較では、人口規模に加えて、都市圏の中での役割の違いも見どころです。三大都市圏の中核市、地方の中枢都市、県庁所在地クラスでは、産業の集積や交通ネットワークの性格が異なります。高齢化率や人口密度を重ねると、同じ50万人規模でも、若い世代の流入で成長する都市と、成熟して年齢構成が進む都市の違いが見えてきます。転勤や移住の候補を比べる際は、規模の順位に加えて、増減の方向と年齢構成を確認することで、街の将来像を想像しやすくなります。</p>
      </RankingEditorial>

      <nav
        aria-label="ページ内リンク"
        style={{ display: "flex", flexWrap: "wrap", gap: 10, margin: "16px 0 24px" }}
      >
        {bands.map((b) => (
          <a key={b.id} href={`#${b.id}`} style={chip}>
            {b.title}({b.rows.length})
          </a>
        ))}
        <a href="#faq" style={chip}>
          よくある質問
        </a>
      </nav>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 20 }}>
        <Link prefetch={false} href="/articles/million-cities" style={linkBtn}>
          📖 100万人都市一覧の記事 →
        </Link>
        <Link prefetch={false} href="/articles/near-million-cities" style={linkBtn}>
          📖 90万人・80万人都市一覧の記事 →
        </Link>
        <Link prefetch={false} href="/articles/designated-cities-comparison" style={linkBtn}>
          📖 政令指定都市20市の比較記事 →
        </Link>
      </div>

      <MetricBox
        title="指標定義"
        unit="人"
        definition="人口50万人以上の市・特別区を、人口の多い順に並べたランキングです。政令指定都市の区は独立した自治体ではないため対象外とし、東京都特別区部(23区の合計値)は二重計上を避けるため順位には含めず、参考値として別に示しています。"
        example={{
          name: ranking[0].name,
          value: ranking[0].population.toLocaleString(),
        }}
        source={dataSources["large-cities"]}
      />

      {tokyo23 && (
        <p
          style={{
            marginTop: 16,
            padding: "12px 16px",
            background: "#fffbeb",
            border: "1px solid #fde68a",
            borderRadius: 10,
            fontSize: 14,
            lineHeight: 1.8,
          }}
        >
          参考:東京都特別区部(23区の合計)の人口は
          {tokyo23.population.toLocaleString()}人です。特別区部を1つの都市として
          数える「100万人都市一覧」と同じ数え方にすると、人口100万人以上の都市は
          {tokyo23.population >= 1_000_000 ? band100.length + 1 : band100.length}
          になります。
        </p>
      )}


      <AdSense />

      {bands.map((b) =>
        b.rows.length === 0 ? null : (
          <section key={b.id} id={b.id} style={{ marginTop: 36 }}>
            <h2 style={{ fontSize: 24, marginBottom: 12 }}>
              {b.title}({b.rows.length}自治体)
            </h2>
            <div style={{ overflowX: "auto" }}>
              <table style={table}>
                <thead>
                  <tr>
                    <th style={th}>順位</th>
                    <th style={{ ...th, textAlign: "left" }}>自治体</th>
                    <th style={{ ...th, textAlign: "left" }}>区分</th>
                    <th style={thNum}>人口(人)</th>
                    <th style={thNum}>面積(km²)</th>
                    <th style={thNum}>人口密度(人/km²)</th>
                    <th style={thNum}>高齢化率</th>
                  </tr>
                </thead>
                <tbody>
                  {b.rows.map((c) => (
                    <tr key={c.code}>
                      <td style={td}>{rankOf.get(c.code)}</td>
                      <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>
                        <Link prefetch={false} href={`/city/${c.code}`} style={{ color: "#1d4ed8" }}>
                          {c.name}
                        </Link>
                      </td>
                      <td style={{ ...td, textAlign: "left" }}>{c.kind}</td>
                      <td style={tdNum}>{c.population.toLocaleString()}</td>
                      <td style={tdNum}>
                        {c.area != null ? c.area.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : "―"}
                      </td>
                      <td style={tdNum}>
                        {c.populationDensity != null
                          ? Math.round(c.populationDensity).toLocaleString()
                          : "―"}
                      </td>
                      <td style={tdNum}>{agingRate(c)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )
      )}

      <section id="faq" style={{ marginTop: 40 }}>
        <h2 style={{ fontSize: 24 }}>Q&amp;A：大都市の人口についてよくある質問</h2>
        {faq.map((item) => (
          <p key={item.q} style={{ lineHeight: 1.9 }}>
            <strong>Q. {item.q}</strong>
            <br />
            A. {item.a}
          </p>
        ))}
      </section>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((item) => ({
            "@type": "Question",
            name: item.q,
            acceptedAnswer: { "@type": "Answer", text: item.a },
          })),
        }}
      />

      <AffiliateSlot topic="moving" />

      <PopulationClusterNav current="/ranking/large-cities" />
      <CompareCTA />

      <p style={{ marginTop: 24, fontSize: 14, color: "#6b7280" }}>
        全自治体の人口ランキングは
        <Link prefetch={false} href="/ranking/population" style={{ color: "#2563eb", textDecoration: "underline" }}>
          人口ランキング
        </Link>
        、面積・人口密度の順位は
        <Link prefetch={false} href="/ranking/area" style={{ color: "#2563eb", textDecoration: "underline" }}>
          面積ランキング
        </Link>
        ・
        <Link prefetch={false} href="/ranking/density" style={{ color: "#2563eb", textDecoration: "underline" }}>
          人口密度ランキング
        </Link>
        で確認できます。
      </p>
          <RankingTools slug="large-cities" />
      <RankingCommentary slug="large-cities" />

    </main>
  );
}

function rankOfDesignated(list: Row[], c: Row): number {
  return list.findIndex((x) => x.code === c.code) + 1;
}

const chip: React.CSSProperties = {
  padding: "6px 14px",
  background: "#eff6ff",
  color: "#1d4ed8",
  borderRadius: 999,
  fontSize: 13,
  fontWeight: 700,
  textDecoration: "none",
};

const linkBtn: React.CSSProperties = {
  display: "inline-block",
  padding: "10px 16px",
  background: "#eff6ff",
  color: "#1d4ed8",
  borderRadius: 10,
  fontWeight: 700,
  fontSize: 14,
  textDecoration: "none",
};

const table: React.CSSProperties = {
  width: "100%",
  minWidth: 640,
  borderCollapse: "collapse",
  background: "#fff",
  border: "1px solid #e5e7eb",
  fontSize: 14,
};

const th: React.CSSProperties = {
  padding: "10px 8px",
  background: "#f3f4f6",
  borderBottom: "1px solid #e5e7eb",
  whiteSpace: "nowrap",
};

const thNum: React.CSSProperties = { ...th, textAlign: "right" };

const td: React.CSSProperties = {
  padding: "10px 8px",
  borderBottom: "1px solid #f1f5f9",
  textAlign: "center",
};

const tdNum: React.CSSProperties = { ...td, textAlign: "right" };
