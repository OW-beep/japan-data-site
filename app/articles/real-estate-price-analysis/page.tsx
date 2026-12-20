import Link from "next/link";
import ArticleDataNote from "@/lib/ArticleDataNote";
import { getRealEstatePriceRanking } from "@/lib/realEstatePrice";
import { getCities } from "@/lib/getCities";
import ArticleLayout from "@/components/ArticleLayout";
import RankingBarChart from "@/components/RankingBarChart";
import JsonLd from "@/components/JsonLd";
import CompareCTA from "@/components/CompareCTA";
import AffiliateSlot from "@/components/AffiliateSlot";

export const metadata = {
  alternates: { canonical: "/articles/real-estate-price-analysis" },
  title: "不動産価格ランキング分析｜港区は天栄村の8,000倍、地価は人口密度と強く連動",
  description:
    "国土交通省「不動産情報ライブラリ」の実際の取引データで、市区町村別の土地・中古マンション価格を分析。地価と人口密度の相関係数は+0.83と非常に強い関係がありました。",
};

const MIN_SAMPLE = 10;

export default function Page() {
  const all = getRealEstatePriceRanking();
  const cities = getCities();
  const densityByCode = new Map(
    cities.map((c) => [c.code, c.populationDensity])
  );

  const landRanking = all
    .filter((c) => c.landPricePerSqm != null && c.landSampleSize >= MIN_SAMPLE)
    .sort((a, b) => (b.landPricePerSqm ?? 0) - (a.landPricePerSqm ?? 0));

  const condoRanking = all
    .filter(
      (c) => c.condoPricePerSqm != null && c.condoSampleSize >= MIN_SAMPLE
    )
    .sort((a, b) => (b.condoPricePerSqm ?? 0) - (a.condoPricePerSqm ?? 0));

  const top12Land = landRanking.slice(0, 12);
  const lowest = landRanking[landRanking.length - 1];
  const highest = landRanking[0];
  const ratio = (highest.landPricePerSqm ?? 0) / (lowest.landPricePerSqm ?? 1);

  function correlation(xs: number[], ys: number[]) {
    const n = xs.length;
    const mx = xs.reduce((s, v) => s + v, 0) / n;
    const my = ys.reduce((s, v) => s + v, 0) / n;
    let num = 0;
    let dx = 0;
    let dy = 0;
    for (let i = 0; i < n; i++) {
      num += (xs[i] - mx) * (ys[i] - my);
      dx += (xs[i] - mx) ** 2;
      dy += (ys[i] - my) ** 2;
    }
    return num / Math.sqrt(dx * dy);
  }

  const pairsForCorr = landRanking
    .map((c) => ({ price: c.landPricePerSqm as number, density: densityByCode.get(c.code) }))
    .filter((p) => p.density != null && p.density > 0) as {
    price: number;
    density: number;
  }[];

  const r = correlation(
    pairsForCorr.map((p) => Math.log10(p.price)),
    pairsForCorr.map((p) => Math.log10(p.density))
  );

  const suzu = landRanking.find((c) => c.name.includes("珠洲市"));

  const faq = [
    {
      q: "土地の価格が最も高い自治体はどこですか？",
      a: `${highest.name}で、平米単価は約${Math.round(
        (highest.landPricePerSqm ?? 0) / 10000
      ).toLocaleString()}万円/m²です。`,
    },
    {
      q: "土地の価格が最も安い自治体はどこですか？",
      a: `${lowest.name}で、平米単価は約${lowest.landPricePerSqm?.toLocaleString()}円/m²です。最も高い${
        highest.name
      }とは、約${Math.round(ratio).toLocaleString()}倍の差があります。`,
    },
    {
      q: "地価は人口密度と関係がありますか？",
      a: `対数変換した地価と人口密度の相関係数は+${r.toFixed(
        2
      )}で、非常に強い正の相関があります。土地が希少な人口密集地ほど地価が高くなるという、経済学的に自然な関係がデータでも裏付けられました。`,
    },
    {
      q: "このデータはどのくらいの取引件数をもとにしていますか？",
      a: `国土交通省「不動産情報ライブラリ」が公開する実際の取引価格情報(直近1年分)をもとに、市区町村ごとに平均しています。取引件数が${MIN_SAMPLE}件未満の自治体はランキングから除外しており、件数が少ない自治体ほど数値が特定の物件に左右されやすい点にはご注意ください。`,
    },
  ];

  return (
    <ArticleLayout
      title="不動産価格ランキング分析｜港区は天栄村の8,000倍"
      summary={`国土交通省「不動産情報ライブラリ」の実際の取引データで、市区町村別の土地価格を分析。最高値の${highest.name}と最安値の${lowest.name}では約${Math.round(
        ratio
      ).toLocaleString()}倍の差があり、地価と人口密度の相関係数は+${r.toFixed(2)}と非常に強い関係がありました。`}
      heroLabel="地価×人口密度 相関係数(対数)"
      heroValue={`+${r.toFixed(2)}`}
      rankingLink="/ranking/real-estate-price"
      path="/articles/real-estate-price-analysis"
      tags={["population"]}
      publishedAt="2026-09-14"
      top3={top12Land.slice(0, 3).map((c, i) => ({
        rank: i + 1,
        name: c.name,
        value: `${Math.round((c.landPricePerSqm ?? 0) / 10000).toLocaleString()}万円/m²`,
      }))}
    >
      <ArticleDataNote slug="real-estate-price-analysis" />
      <div style={box}>
        <h2>地価TOP12(宅地・平米単価)</h2>

        <p>
          国土交通省「不動産情報ライブラリ」が公開する、実際の
          不動産取引価格情報(直近1年分)をもとに、市区町村別の
          宅地(土地)の平米単価を集計しました。
        </p>

        <RankingBarChart
          items={top12Land.map((c) => ({
            name: c.name,
            value: (c.landPricePerSqm ?? 0) / 10000,
            displayValue: `${Math.round(
              (c.landPricePerSqm ?? 0) / 10000
            ).toLocaleString()}万円/m²`,
          }))}
        />

        <p style={{ marginTop: 12, fontSize: 14, color: "var(--muted)" }}>
          1位の{highest.name}は平米あたり約
          {Math.round((highest.landPricePerSqm ?? 0) / 10000).toLocaleString()}
          万円。最も安い{lowest.name}(約
          {lowest.landPricePerSqm?.toLocaleString()}円/m²)とは、実に約
          {Math.round(ratio).toLocaleString()}倍の開きがあります。
        </p>
      </div>

      <div style={box}>
        <h2>地価は人口密度と強く連動する</h2>

        <p>
          地価(対数変換)と人口密度(対数変換)の相関係数を計算すると
          <strong>+{r.toFixed(2)}</strong>
          という、非常に強い正の相関が確認できました。土地が
          希少な人口密集地ほど地価が高くなるという、経済学的に
          自然な関係が、実際の取引データでもはっきり裏付けられた
          形です。これは「人口密度ランキング」と「不動産価格
          ランキング」の上位が、東京都心・大阪市心部を中心に
          大きく重なることからも分かります。
        </p>
      </div>

      <div style={box}>
        <h2>価格が安い地域にも、それぞれ事情がある</h2>

        <p>
          地価が安い自治体の中には、{suzu?.name}のように、令和6年
          能登半島地震で大きな被害を受けた地域も含まれています。
          震災後は住宅需要そのものが落ち込んでいることが、地価
          にも影響していると考えられます。地価の安さを単純に
          「不人気」と捉えるのではなく、その背景にある事情を
          あわせて見ることが大切です。
        </p>

        <p>
          一方で、単に人口が少なく取引自体が少ない自治体では、
          数件の特殊な取引だけで平均値が大きく振れることもある
          ため、取引件数が少ないランキング下位の数値は、参考
          程度に見るのがよいでしょう。
        </p>
      </div>

      <div style={box}>
        <h2>例外と「真ん中」から見る：平均単価の使い方</h2>
        <p>
          最高値と最安値の差は目を引きますが、実際に家を買う人が
          知りたいのは「真ん中あたり」の水準です。取引件数10件以上の
          {landRanking.length.toLocaleString()}自治体で見ると、土地の平米単価の
          中央値は約32,636円でした。100m²の土地なら約326万円という
          計算です。同じ100m²でも{highest.name}では約4億4,682万円、
          {lowest.name}では約5万5,600円になります。中古マンションは
          {condoRanking.length.toLocaleString()}自治体が対象で、平米単価の
          中央値は約295,434円、最も高い{condoRanking[0].name}の
          約227万円に対して、最も安い{condoRanking[condoRanking.length - 1].name}は
          約69,765円と、土地ほどではないものの約32倍の開きがあります。
        </p>
        <p>
          人口密度との相関が強くても、例外はあります。大阪圏の
          寝屋川市は密度1km²あたり約9,301人と高いのに土地は約149,722円/m²、
          鎌ケ谷市も密度約5,215人で約114,628円/m²です。一方、岡崎市は
          密度約993人でも約116,189円/m²、印西市は密度約829人で
          約98,440円/m²あります。都心までの距離や駅の近さ、住宅地として
          開発された時期によって、同じ密度でも価格は大きく変わります。
          また上位の千代田区は土地の取引が11件、中央区は12件と少なく、
          数件の高額取引で平均が動きます。目黒区112件、品川区132件の
          ように件数が多い自治体の平均のほうが、安定した目安になります。
        </p>
        <p>
          予算を考えるときは、平米単価に希望の面積を掛けて総額の
          感覚をつかみ、取引件数が少ない自治体では幅を持って見るのが
          実用的です。土地と中古マンションでは対象自治体数も価格帯も
          違うため、同じランキング感覚で比べないことも大切です。
        </p>
      </div>

      

      <div style={box}>
        <h2>港区は天栄村の8,000倍——平均単価の使い方と限界</h2>
        <p>地価（宅地・平米単価）の上位と下位では、港区と福島県天栄村で約8,000倍の差があります。地価は人口密度と強く連動しますが、平均単価は取引のあった地点の平均であり、取引件数が少ない自治体では数件の取引で値が大きく動きます。価格が安い地域にも、山間部・離島・需要の薄さなど、それぞれの事情があります。安さだけを見て「お得」と判断すると、売却のしにくさや維持管理の条件を見落とします。</p>
        <p>取引価格の原典確認には国土交通省の<a href="https://www.reinfolib.mlit.go.jp/" target="_blank" rel="noopener noreferrer" style={link}>不動産情報ライブラリ</a>が使えます。地点ごとの取引事例と件数を見ることで、平均単価が何件の取引から作られた数字かを確認できます。公示地価・基準地価と実取引価格は性質が違う点も、比べる際の前提です。</p>
        <p>使い方の手順は、①平均単価で地域の価格水準を掴む、②取引件数（サンプル数）を確認して数字の安定度を見る、③候補地の実取引事例を地点単位で比べる、④住居費は家賃・修繕・交通費まで含めた月額で判断する、の順です。地価の順位は需要の強さの反映であり、住みやすさの順位ではありません。</p>
              <p>地価が人口密度と強く連動することは、需要の集まる場所ほど土地が高いという当たり前の構造の確認でもあります。例外と「真ん中」から見ると、平均単価が中位の自治体でも、駅前と郊外では価格が大きく違います。自治体平均は候補地の予算感を掴む入口であり、実際の物件価格は地点で決まります。価格が安い地域では、売却や賃貸の相手が見つかりにくい流動性の低さも含めて判断する必要があります。買う価格だけでなく、手放すときの条件まで考えることが、不動産の数字の読み方です。</p>
              <p>不動産価格は、買う人にとっては支出、売る人にとっては資産であり、同じ数字の評価が立場で逆転します。地価の高い街は需要が強い証拠でもあり、低い街は住居費を抑えられる余地でもあります。順位を優劣として読まず、自分の立場と目的に合わせて使うことが、このデータとの付き合い方です。</p>
      </div>
<div style={box}>
        <h2>Q&amp;A：不動産価格ランキングについてよくある質問</h2>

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
        <h2>不動産価格から言えること</h2>

        <p>
          実際の取引データから見えてきたのは、地価が人口密度と
          いう物理的な制約に強く規定されているという、ある意味で
          当たり前でありながら、データで裏付けるまでは断言
          できなかった事実です。中古マンション価格についても
          同様の傾向があり、都心部への集中がいかに強いかが
          分かります。
        </p>

        <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 16 }}>
          出典：国土交通省「不動産情報ライブラリ」不動産価格
          (取引価格・成約価格)情報
        </p>

        <p>
          <Link prefetch={false} href="/ranking/real-estate-price" style={link}>
            不動産価格ランキングを見る
          </Link>
          {" ｜ "}
          <Link prefetch={false} href="/ranking/density" style={link}>
            人口密度ランキングを見る
          </Link>
        </p>

        <CompareCTA />
      </div>

      <AffiliateSlot topic="realestate" />
    </ArticleLayout>
  );
}

const box: React.CSSProperties = {
  background: "var(--surface)",
  padding: "20px 24px",
  border: "1px solid var(--line)",
  marginBottom: 20,
};

const link: React.CSSProperties = {
  color: "var(--indigo)",
  textDecoration: "underline",
};
