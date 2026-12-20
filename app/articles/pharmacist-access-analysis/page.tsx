import Link from "next/link";
import ArticleDataNote from "@/lib/ArticleDataNote";
import { getMunicipalities } from "@/lib/municipalities";
import ArticleLayout from "@/components/ArticleLayout";
import RankingBarChart from "@/components/RankingBarChart";
import JsonLd from "@/components/JsonLd";
import CrossScatter from "@/components/CrossScatter";
import { analyzeCross } from "@/lib/crossAnalysis";

export const metadata = {
  alternates: { canonical: "/articles/pharmacist-access-analysis" },
  title: "薬剤師数ランキング分析｜「研究医療都市」というもう1つのパターン",
  description:
    "人口10万人あたりの薬剤師数を分析。東京都心区に加え、国立長寿医療研究センターのある愛知県大府市、静岡がんセンターのある長泉町など、国立の医療研究機関を抱える自治体が上位に入りました。",
};

export default function Page() {
  const base = getMunicipalities()
    .filter((c) => c.pharmacistsCount != null && c.population >= 3000)
    .map((c) => ({
      ...c,
      per100k: ((c.pharmacistsCount ?? 0) / c.population) * 100000,
    }));

  const ranking = [...base].sort((a, b) => b.per100k - a.per100k);
  const top10 = ranking.slice(0, 10);
  const average = base.reduce((s, c) => s + c.per100k, 0) / base.length;
  const zeroCount = base.filter((c) => c.pharmacistsCount === 0).length;

  const researchTowns = ranking.filter((c) =>
    ["大府市", "矢巾町", "長泉町", "つくば市"].some((n) =>
      c.name.includes(n)
    )
  );

  // 掛け合わせ: 高齢化率・医師数との関係(実集計)
  const crossAging = analyzeCross("aging", "pharmacist");
  const crossDoctors = analyzeCross("doctors", "pharmacist");
  const withAging = base
    .map((c) => ({
      ...c,
      agingRate: (c.elderlyPopulation / c.population) * 100,
      perElderly:
        c.elderlyPopulation > 0
          ? ((c.pharmacistsCount ?? 0) / c.elderlyPopulation) * 10000
          : 0,
    }))
    .sort((a, b) => a.agingRate - b.agingRate);
  const median = (vals: number[]) => {
    const s = [...vals].sort((a, b) => a - b);
    return s[Math.floor(s.length / 2)] ?? 0;
  };
  const agingQuartiles = [0, 1, 2, 3].map((i) => {
    const q = withAging.slice(
      Math.floor((i * withAging.length) / 4),
      Math.floor(((i + 1) * withAging.length) / 4)
    );
    return {
      label: `高齢化率 ${q[0].agingRate.toFixed(0)}〜${q[q.length - 1].agingRate.toFixed(0)}%`,
      phMedian: median(q.map((c) => c.per100k)),
      perElderlyMedian: median(q.map((c) => c.perElderly)),
    };
  });
  const zeroTowns = withAging.filter((c) => c.pharmacistsCount === 0);
  const zeroAging =
    zeroTowns.reduce((s, c) => s + c.agingRate, 0) / Math.max(1, zeroTowns.length);

  const faq = [
    {
      q: "薬剤師数(人口10万人あたり)が全国1位の自治体はどこですか？",
      a: `東京都千代田区が${top10[0].per100k.toFixed(
        1
      )}人で全国1位です。都心のオフィス街としての通院需要に加え、大規模な調剤薬局チェーンの本部機能が集積していることも要因とみられます。`,
    },
    {
      q: "東京都以外で薬剤師数が多いのはどんな自治体ですか？",
      a: "国立の医療研究機関を抱える自治体が目立ちます。愛知県大府市には国立長寿医療研究センター、静岡県長泉町には静岡県立静岡がんセンター、岩手県矢巾町には岩手医科大学附属病院があり、いずれも人口規模に見合わない高い薬剤師数につながっています。",
    },
    {
      q: "薬剤師が1人もいない自治体はありますか？",
      a: `今回の集計では、薬剤師数が0人として登録されている自治体が${zeroCount}町村ありました。近隣自治体の薬局に頼っている地域です。`,
    },
  ];

  return (
    <ArticleLayout
      title="薬剤師数ランキング分析：「研究医療都市」というもう1つのパターン"
      summary={`人口10万人あたりの薬剤師数を全国${base.length.toLocaleString()}自治体で比較すると、全国平均${average.toFixed(
        1
      )}人に対し、東京都千代田区が${top10[0].per100k.toFixed(
        1
      )}人で全国1位。医師数・歯科医師数の記事で見た「大学城下町」とは別に、国立の医療研究機関を抱える自治体が上位に入るという、新しいパターンが見えてきました。`}
      heroLabel="薬剤師数 全国1位"
      heroValue={`${top10[0].name} ${top10[0].per100k.toFixed(1)}人`}
      rankingLink="/ranking/pharmacist"
      path="/articles/pharmacist-access-analysis"
      tags={["aging"]}
      publishedAt="2026-08-20"
      top3={[
        { rank: 1, name: top10[0].name, value: `${top10[0].per100k.toFixed(1)}人` },
        { rank: 2, name: top10[1].name, value: `${top10[1].per100k.toFixed(1)}人` },
        { rank: 3, name: top10[2].name, value: `${top10[2].per100k.toFixed(1)}人` },
      ]}
    >
      <ArticleDataNote slug="pharmacist-access-analysis" />
      <div style={box}>
        <p style={lead}>
          薬剤師数(人口10万人あたり)を見ると、医師数・
          歯科医師数の分析記事とは少し違う顔ぶれが見えて
          きます。全国{base.length.toLocaleString()}自治体
          の平均は{average.toFixed(1)}人でした。
        </p>
      </div>

      <div style={box}>
        <h2>薬剤師数TOP10</h2>

        <RankingBarChart
          items={top10.map((c) => ({
            name: c.name,
            value: c.per100k,
            displayValue: `${c.per100k.toFixed(1)}人`,
          }))}
        />

        <p style={{ marginTop: 16, color: "#4b5563" }}>
          上位5位までは東京都心区が占めていますが、6位以下に
          目を向けると、これまでの医師数・歯科医師数の記事
          では見られなかった「国立の医療研究機関を抱える
          自治体」というパターンが浮かび上がります。
        </p>
      </div>

      {researchTowns.length > 0 && (
        <div style={box}>
          <h2>「研究医療都市」という第3のパターン</h2>

          <RankingBarChart
            items={researchTowns.map((c) => ({
              name: c.name,
              value: c.per100k,
              displayValue: `${c.per100k.toFixed(1)}人`,
            }))}
            barColor="#059669"
          />

          <p style={{ marginTop: 16, color: "#4b5563" }}>
            愛知県大府市には国立長寿医療研究センター、静岡県
            長泉町には静岡県立静岡がんセンター、岩手県矢巾町
            には岩手医科大学附属病院、茨城県つくば市には
            筑波大学附属病院をはじめとする研究機関が集積して
            います。医師数・歯科医師数の記事で見た「私立
            大学の城下町」とは異なり、国が主導する高度専門
            医療・研究機関が立地することで、薬剤師の需要が
            人口規模に見合わない水準まで押し上げられている
            ケースです。都市の規模ではなく、その都市が
            どんな機能を担っているかが数字に表れる好例だと
            言えます。
          </p>
        </div>
      )}

      <div style={box}>
        <h2>薬を必要とする人が多い街ほど、薬剤師は薄い</h2>
        <p>
          薬剤師数を高齢化率と掛け合わせると、直感とは逆の
          関係が見えます。人口3,000人以上の
          {crossAging?.n.toLocaleString()}自治体で相関係数は
          {crossAging?.r.toFixed(2)}と、高齢化が進んだ自治体ほど
          人口あたり薬剤師数が少ない傾向がありました。一方、
          医師数との相関は{crossDoctors?.r.toFixed(2)}と強く、
          薬剤師は「患者の多さ」よりも「医療機関の集積」に
          付いて分布していることがうかがえます。
        </p>
        <CrossScatter xKey="aging" yKey="pharmacist" />
        <RankingBarChart
          items={agingQuartiles.map((q) => ({
            name: q.label,
            value: q.perElderlyMedian,
            displayValue: `高齢者1万人あたり中央値 ${q.perElderlyMedian.toFixed(1)}人`,
          }))}
          barColor="#0e7490"
        />
        <p style={{ marginTop: 16, color: "#4b5563" }}>
          高齢化率で自治体を4等分すると、最も若いグループの
          薬剤師数は人口10万人あたり中央値
          {agingQuartiles[0].phMedian.toFixed(0)}人、高齢者1万人あたり
          {agingQuartiles[0].perElderlyMedian.toFixed(1)}人。
          最も高齢化が進んだグループではそれぞれ
          {agingQuartiles[3].phMedian.toFixed(0)}人・
          {agingQuartiles[3].perElderlyMedian.toFixed(1)}人まで下がります。
          薬剤師が0人の{zeroCount}町村も、平均高齢化率は
          {zeroAging.toFixed(1)}%と全体より高めでした。
        </p>
        <p>
          <strong>推察：</strong>調剤薬局は処方箋の枚数で経営が
          成り立つため、病院・診療所が集まる場所に集まりやすく、
          高齢者が多くても医療機関が少なければ薬局も増えにくい、
          という構造が背景にあると考えられます。つまり
          「高齢者が多い＝薬を受け取りやすい」とは限らず、
          むしろ逆の地域ほど、かかりつけ薬局を早めに決めておく
          価値が大きいと言えます。
        </p>
        <p>
          <strong>読者への次の一手：</strong>引っ越しや親の住む街を
          考えるときは、薬剤師数の順位だけでなく、①自宅から
          通える範囲の薬局数、②かかりつけ薬剤師・お薬手帳の
          活用、③通院先と薬局の距離の組み合わせを確認して
          ください。自治体単位の数字は、その入口の物差しです。
        </p>
      </div>

      <div style={box}>
        <h2>薬剤師数で見落としやすい前提</h2>

        <p>
          医師数・歯科医師数の記事と同様、この統計は薬剤師の
          勤務地ベースの集計です。調剤薬局チェーンの本部や
          物流拠点が置かれている自治体でも数値が高く出ることが
          あり、必ずしも住民が薬を受け取りやすいかどうかを
          直接表しているわけではない点にご注意ください。
        </p>
      </div>

      <div style={box}>
        <h2>研究医療都市という例外——薬剤師が集まる理由は住民の数ではない</h2>
        <p>薬剤師数の上位には、病院・研究機関・薬局チェーンの本部がある「研究医療都市」型の自治体が並び、薬を必要とする高齢者が多い街ほど薬剤師が薄いという掛け合わせの結果と対照的でした。これは反例というより、薬剤師数が勤務地ベースで数えられることの表れです。厚生労働省<a href="https://www.mhlw.go.jp/toukei/saikin/hw/ishi/22/dl/R04_2houdou.pdf" target="_blank" rel="noopener noreferrer" style={link}>「令和4年医師・歯科医師・薬剤師統計」</a>は届出票の集計で、従事場所に基づきます。本部機能のある自治体では、住民向けの薬局の厚み以上に数値が跳ね上がります。</p>
        <p>判断してよいのは「薬剤師数が多い自治体は医療関連の集積がある」までで、「薬が手に入りやすい街」とそのまま判断することはできません。次の一手は、候補地で実際に利用する薬局までの距離と営業時間、在宅医療に対応する薬局の有無を確認することです。</p>
      </div>

      <div style={box}>
        <h2>Q&amp;A：薬剤師数ランキングについてよくある質問</h2>

        {faq.map((item) => (
          <p key={item.q}>
            <strong>Q. {item.q}</strong>
            <br />
            A. {item.a}
          </p>
        ))}
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((item) => ({
            "@type": "Question",
            name: item.q,
            acceptedAnswer: {
              "@type": "Answer",
              text: item.a,
            },
          })),
        }}
      />

            <div style={box}>
        <h2>大府市・長泉町・矢巾町・つくば市——研究医療都市に薬剤師が集まる理由</h2>
        <p>人口10万人あたり薬剤師数の上位5位までは東京都心区が占めますが、6位以下には愛知県大府市、静岡県長泉町、岩手県矢巾町、茨城県つくば市のような、国立の医療研究機関や大学附属病院を抱える自治体が入ります。大府市には国立長寿医療研究センター、長泉町には静岡県立静岡がんセンター、矢巾町には岩手医科大学附属病院、つくば市には筑波大学附属病院をはじめとする研究機関が集積しています。都市の規模ではなく、その都市が担う機能が数字に表れる好例です。</p>
        <p>薬剤師数を高齢化率と掛け合わせると、高齢化が進んだ自治体ほど人口あたり薬剤師数が少ないという、直感とは逆の関係が見えます。医師数との相関は強く、薬剤師は患者の多さよりも医療機関の集積に付いて分布しています。薬剤師が0人の町村は平均高齢化率が全体より高めであり、薬を必要とする人が多い街ほど薬剤師は薄いという構造があります。勤務地ベースの数え方であるため、隣接自治体の薬局を使う生活圏は数字に反映されません。</p>
        <ol>
          <li>薬剤師数の順位を見たら、研究機関や大学附属病院の立地を確認する</li>
          <li>高齢化率と並べて、需要の厚さと供給の薄さの組み合わせを把握する</li>
          <li>薬剤師が少ない場合は、隣接自治体の医療機関・薬局までの距離を調べる</li>
          <li>医師数とあわせて、医療集積全体の姿を見る</li>
        </ol>
        <p>薬剤師数の原典は厚生労働省の医師・歯科医師・薬剤師統計です。勤務地ベースの集計である点を踏まえて読む必要があります。</p>
        <p>出典の確認先：<a href="https://www.mhlw.go.jp/toukei/list/33-20.html" target="_blank" rel="noopener noreferrer" style={link}>厚生労働省「医師・歯科医師・薬剤師統計」</a></p>
      </div>

<div style={box}>
        <h2>薬剤師数で分かったこと、残る問い</h2>

        <p>
          薬剤師数ランキングからは、医師数・歯科医師数と
          同じ「都心部」「大学城下町」に加え、「国立の
          研究医療都市」という第3のパターンが見えてきました。
          医療系の記事を横断して読むことで、それぞれの
          自治体がどんな医療機能を担っているのかが、より
          立体的に見えてきます。
        </p>

        <p>
          <Link prefetch={false} href="/articles/doctors-analysis" style={link}>
            医師数ランキング分析を見る
          </Link>
          {" ｜ "}
          <Link prefetch={false} href="/articles/dentist-access-analysis" style={link}>
            歯科医師数ランキング分析を見る
          </Link>
          {" ｜ "}
          <Link prefetch={false} href="/articles/hospital-access-analysis" style={link}>
            病院数ランキング分析を見る
          </Link>
        </p>
      </div>
    </ArticleLayout>
  );
}

const box: React.CSSProperties = {
  background: "#fff",
  padding: 16,
  borderRadius: 12,
  border: "1px solid #e5e7eb",
  marginBottom: 20,
};

const lead: React.CSSProperties = {
  fontSize: 16,
  color: "#374151",
  margin: 0,
};

const link: React.CSSProperties = {
  color: "#2563eb",
  textDecoration: "underline",
};
