import { getMunicipalities } from "@/lib/municipalities";
import ArticleDataNote from "@/lib/ArticleDataNote";
import { getAgeRows } from "@/lib/ageRates";
import ArticleLayout from "@/components/ArticleLayout";
import RankingBarChart from "@/components/RankingBarChart";
import JsonLd from "@/components/JsonLd";
import BookRecommendation from "@/components/BookRecommendation";
import { BOOKS } from "@/lib/amazonBooks";
import Link from "next/link";

export const metadata = {
    // 子ども人口割合ランキングと対象・結論が重複するためnoindex(follow維持)。入口は/ranking/childへ集約。
    robots: { index: false, follow: true },
  alternates: { canonical: "/articles/child-top50" },
  title: "子供が多い市町村TOP50｜子ども人口割合ランキング【2025年国勢調査】",
  description:
    "15歳未満人口の割合が高い自治体トップ50を紹介。人数(絶対数)で見た場合のランキングもあわせて掲載し、子供が多い市町村を割合・人数の両方から分析します。",
};

export default function Page() {
  // 令和7年国勢調査(取れていなければ令和2年)の年齢別人口で計算する
  const ranking = getAgeRows().rows.map((c) => ({
    ...c,
    population: c.pop,
    elderlyPopulation: c.elderly,
    childPopulation: c.child,
  }))
    .filter(
      (c) => c.childPopulation != null && c.population > 0
    )
    .map((c) => ({
      ...c,
      rate: (c.childPopulation / c.population) * 100,
    }))
    .sort((a, b) => b.rate - a.rate)
    .slice(0, 50);

  const average =
    ranking.reduce((s, c) => s + c.rate, 0) /
    ranking.length;

  const okinawaCount = ranking.filter((c) =>
    c.name.startsWith("沖縄県")
  ).length;

  const smallCount = ranking.filter(
    (c) => c.population < 3000
  ).length;

  const allMunis = getMunicipalities().filter(
    (c) => c.birthRate != null && c.population >= 3000
  );
  const birthTop50Names = new Set(
    [...allMunis]
      .sort((a, b) => (b.birthRate ?? 0) - (a.birthRate ?? 0))
      .slice(0, 50)
      .map((c) => c.name)
  );
  const overlapCount = ranking.filter((c) =>
    birthTop50Names.has(c.name)
  ).length;

  const kikuyo = ranking.find((c) => c.name.includes("菊陽町"));

  const byCount = getAgeRows().rows.map((c) => ({
    ...c,
    population: c.pop,
    elderlyPopulation: c.elderly,
    childPopulation: c.child,
  }))
    .filter((c) => c.childPopulation != null)
    .sort((a, b) => (b.childPopulation ?? 0) - (a.childPopulation ?? 0))
    .slice(0, 10);

  const faq = [
    {
      q: "子供が多い市町村ランキングは、人数と割合のどちらで見るべきですか？",
      a: `目的によって異なります。「子育て関連の店舗を出したい」など市場規模を知りたい場合は人数(絶対数)、「子育て世帯の割合が高い、活気のある地域を知りたい」場合は割合が参考になります。人数では${byCount[0].name}が全国最多(${byCount[0].childPopulation?.toLocaleString()}人)ですが、割合では${ranking[0].name}(${ranking[0].rate.toFixed(1)}%)が1位と、両者はかなり異なる顔ぶれになります。`,
    },
    {
      q: "子ども人口割合TOP50は、出生率TOP50とどれくらい重なりますか？",
      a: `重なりは${overlapCount}自治体(50分の${overlapCount})にとどまります。子ども比率は「今、その地域にどれだけ子どもが住んでいるか」、出生率は「その地域でどれだけ子どもが生まれているか」を示す別の指標のため、片方が高くてももう片方が高いとは限りません。`,
    },
    {
      q: "子ども人口割合が高いのに出生率はそれほど高くない自治体はありますか？",
      a: kikuyo
        ? `あります。代表例が熊本県菊陽町(子ども比率${kikuyo.rate.toFixed(1)}%)です。TSMC(台湾積体電路製造)の熊本工場進出にともなう雇用創出で、子育て世代の転入が急増したことが要因とみられ、出生率そのものの上昇というより「転入による子ども比率の上昇」に近い動きです。`
        : "地域によっては、出生率よりも子育て世代の転入(移住・宅地開発)によって子ども比率が押し上げられているケースがあります。",
    },
  ];

  return (
    <ArticleLayout
      title="子ども人口ランキングTOP50分析"
      summary={`子ども比率(15歳未満人口の割合)が高い自治体を分析しました。TOP50のうち、実に4割以上(${okinawaCount}自治体)を沖縄県の市町村が占めています。`}
      heroLabel="TOP50平均子ども比率"
      heroValue={`${average.toFixed(1)}%`}
      rankingLink="/ranking/child"
      path="/articles/child-top50"
      tags={["child"]}
      publishedAt="2026-02-27"
      top3={[
        {
          rank: 1,
          name: ranking[0].name,
          value: `${ranking[0].rate.toFixed(1)}%`,
        },
        {
          rank: 2,
          name: ranking[1].name,
          value: `${ranking[1].rate.toFixed(1)}%`,
        },
        {
          rank: 3,
          name: ranking[2].name,
          value: `${ranking[2].rate.toFixed(1)}%`,
        },
      ]}
    >
      <ArticleDataNote slug="child-top50" />
      <div style={box}>
        <h2>子ども比率TOP15</h2>

        <p style={{ marginBottom: 16, color: "#4b5563" }}>
          全国平均の子ども比率が約11%であるのに対し、
          TOP15は軒並みその1.5倍を超える水準です。
          離島や沖縄県の自治体が目立つ一方、大都市近郊の
          ベッドタウンも複数ランクインしている点に
          注目してください。
        </p>

        <RankingBarChart
          items={ranking.slice(0, 15).map((c) => ({
            name: c.name,
            value: c.rate,
            displayValue: `${c.rate.toFixed(1)}%`,
          }))}
        />
      </div>

      <div style={box}>
        <h2>「人数」で見ると、政令指定都市が上位に</h2>

        <p>
          ここまでは15歳未満人口の「割合」で見たランキングですが、
          子どもの「人数」(絶対数)で見ると、全く違う顔ぶれになります。
          子育て関連の出店計画や商圏調査など、地域の子育て市場の
          規模そのものを知りたい場合は、こちらの人数ベースの
          ランキングの方が参考になります。
        </p>

        <RankingBarChart
          items={byCount.map((c) => ({
            name: c.name,
            value: c.childPopulation ?? 0,
            displayValue: `${(c.childPopulation ?? 0).toLocaleString()}人`,
          }))}
        />

        <p style={{ marginTop: 12, fontSize: 14, color: "#6b7280" }}>
          人数では{byCount[0].name}(
          {(byCount[0].childPopulation ?? 0).toLocaleString()}人)を
          筆頭に、横浜市・大阪市・名古屋市・札幌市といった
          政令指定都市が上位を占めます。これらの都市は子ども比率
          そのものは全国平均並みでも、人口総数が大きいため、
          人数では圧倒的な規模になります。「子どもの割合が高い町」
          と「子どもの人数が多い都市」は、まったく別のランキング
          になるという点に注意してください。
        </p>
      </div>

      <div style={box}>
        <h2>分析：沖縄県が上位を席巻</h2>

        <p>
          今回のTOP50のうち、{okinawaCount}
          自治体が沖縄県の市町村です。全国平均の子ども比率が
          {average.toFixed(1)}%であるのに対し、1位の
          {ranking[0].name}は{ranking[0].rate.toFixed(1)}%と、
          平均を大きく上回っています。沖縄県は合計特殊出生率が
          全国で最も高い都道府県として知られており、その傾向が
          市町村単位のデータにもはっきりと表れています。
          子育て世帯を支える地域のつながりの強さや、
          三世代同居・近居が比較的多い家族構成が、
          こうした高い子ども比率の背景にあると考えられています。
        </p>

        <p>
          沖縄県以外では、福岡県新宮町や三重県朝日町、
          熊本県合志市など、大都市近郊のベッドタウンが
          上位に入っています。これらの自治体に共通するのは、
          比較的地価が手頃でありながら、福岡市や名古屋市、
          熊本市といった中心都市への通勤・通学が可能な立地にある
          という点です。宅地開発が進み、子育て世代の転入が
          続いていることが、子ども比率を押し上げている
          要因と考えられます。
        </p>

        <p>
          一方で、離島の小規模自治体(鹿児島県三島村・十島村、
          東京都御蔵島村、沖縄県渡嘉敷村など)も
          上位に名を連ねています。これらは人口自体が数百人と
          非常に少ないため、少数の子育て世帯が転入するだけで
          比率が大きく変動しやすいという特徴があります。
          比率だけでなく、実際の人口規模もあわせて見ることが
          大切です。
        </p>
      </div>

      <div style={box}>
        <h2>子ども比率と出生率の違い</h2>

        <p>
          子ども比率(15歳未満人口の割合)は、あくまで
          「現時点での人口構成」を示す指標であり、
          出生率(1人の女性が生涯に産む子どもの数の推計値)とは
          異なる概念です。子育て世代の転入が多い地域では、
          出生率そのものがそれほど高くなくても、子ども比率は
          高く算出されることがあります。逆に、出生率が
          高くても、進学や就職で若年層が地域外へ流出していれば、
          子ども比率は伸び悩みます。両方の指標をあわせて見ることで、
          その地域が「子育て世帯に選ばれている」のか、
          「地域内で自然に子どもが生まれ育っている」のかを
          より正確に読み解くことができます。
        </p>
      </div>

      <div style={box}>
        <h2>ランキング下位の自治体にも目を向ける</h2>

        <p>
          子ども比率が低い自治体の多くは、高齢化率が
          高い自治体と重なります。若年層の進学・就職による
          流出が続いた結果、地域内の年齢構成が高齢層に
          偏り、相対的に子どもの割合が下がっているためです。
          こうした自治体では、子育て支援策の拡充や、
          移住・定住促進策によって若い世代を呼び込もうと
          する取り組みが各地で行われています。子ども比率
          ランキングの上位・下位を比較することは、
          こうした地域政策の効果を検証する手がかりにも
          なります。
        </p>

        <p>
          本サイトでは、子ども比率のほかにも高齢化率・
          人口密度・財政力指数など複数のランキングを
          掲載しています。子ども比率が高い自治体が、
          高齢化率や財政力指数の面でどのような特徴を
          持っているかを見比べることで、単一の指標だけでは
          分からない、地域ごとの人口構造の全体像が
          見えてきます。
        </p>
      </div>

      <div style={box}>
        <h2>沖縄県の子ども比率が高い理由</h2>

        <p>
          沖縄県は、厚生労働省が公表する都道府県別の
          合計特殊出生率でも、長年にわたり全国トップの
          水準を維持している地域です。2024年のデータでも
          沖縄県は1.54と、全国平均の1.15を0.39ポイント
          上回っています。この記事のTOP50には
          {okinawaCount}の沖縄県自治体がランクインしており、
          都道府県単位の出生率と、市町村単位の子ども比率の
          両方で、沖縄県が高い水準にあることが確認できます。
        </p>

        <p>
          背景としてよく指摘されるのは、平均初婚年齢が
          全国平均より若い傾向にあること、三世代同居や
          近居の割合が比較的高く、子育てを親族で
          支え合う文化が根付いていること、そして
          気候や住宅事情など生活コストの面で、大都市圏と
          比べて子育てのハードルが相対的に低いと
          感じられやすいことなどが挙げられます。
          もちろん、こうした要因がすべての家庭に
          当てはまるわけではありませんが、都道府県単位・
          市町村単位の双方で一貫した傾向が見られる点は、
          データとして非常に興味深い事実です。
        </p>
      </div>

      <div style={box}>
        <h2>「子どもが多い街」と「出生率が高い街」は別物</h2>

        <p>
          今回、子ども人口割合TOP50と、出生率(合計特殊
          出生率)TOP50を突き合わせたところ、重なっていた
          のはわずか{overlapCount}自治体でした。半数以上の
          自治体は、子ども比率は高いのに出生率ランキングでは
          TOP50に入っていません。これは、子ども比率が
          「今そこに住んでいる子どもの割合」を映す指標で
          あるのに対し、出生率は「その地域でどれだけ子どもが
          生まれているか」を映す指標であり、性質が異なる
          ためです。
        </p>

        {kikuyo && (
          <p>
            分かりやすい例が熊本県菊陽町(子ども比率
            {kikuyo.rate.toFixed(1)}%)です。台湾のTSMC
            (台湾積体電路製造)による熊本工場進出で
            雇用が急増し、子育て世代の転入が相次いだ
            ことが、子ども比率を押し上げた主な要因と
            みられます。出生率そのものが急上昇したという
            より、「よそから子育て世帯が移り住んできた」
            結果としての子ども比率上昇です。企業誘致や
            雇用創出が、出生そのものより先に地域の人口
            構成を変える典型例と言えます。
          </p>
        )}
      </div>

      <div style={box}>
        <h2>Q&amp;A：子ども人口割合ランキングについてよくある質問</h2>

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

      <BookRecommendation books={[BOOKS.chihouShoumetsu2]} />

      <div style={box}>
        <h2>子ども人口を暮らしの判断に使うなら</h2>

        <p>
          子ども人口割合ランキングTOP50のうち、
          {okinawaCount}自治体を沖縄県が占め、
          {smallCount}自治体は人口3,000人未満の
          小規模な離島・町村でした。「子どもが多い街」と
          一括りにされがちですが、その中身は地域独自の
          文化(沖縄県)と、宅地開発による転入(ベッドタウン)
          という、成り立ちの異なる2つの現象です。
        </p>


        <p>
          <Link prefetch={false} href="/articles/birth-rate" style={link}>
            出生率ランキング分析を見る
          </Link>

          {" ｜ "}
          <Link prefetch={false} href="/articles/youngest-municipalities" style={link}>
            平均年齢が若い自治体ランキングを見る
          </Link>
          {" ｜ "}
          <Link prefetch={false} href="/articles/library-child-ratio-analysis" style={link}>
            図書館の充実度と子供の割合の関係を見る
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

const link: React.CSSProperties = {
  color: "#2563eb",
  textDecoration: "underline",
};
