import Link from "next/link";
import ArticleDataNote from "@/lib/ArticleDataNote";
import { getMunicipalities } from "@/lib/municipalities";
import ArticleLayout from "@/components/ArticleLayout";
import RankingBarChart from "@/components/RankingBarChart";
import PersonalNote from "@/components/PersonalNote";

export const metadata = {
  alternates: { canonical: "/articles/daycare-access" },
  title: "保育園あたり子ども人口ランキング分析｜東京23区と大阪の差",
  description:
    "保育園1施設あたりの子ども人口をランキング分析。小規模町村が上位を占める一方、人口20万人以上の都市だけで比較すると東京23区と大阪府内の自治体で驚くほど差が開く理由を、元自治体職員の視点も交えて解説します。",
};

export default function Page() {
  const base = getMunicipalities().filter(
    (c) =>
      c.daycareCount != null &&
      c.daycareCount > 0 &&
      c.childPopulation >= 500
  );

  const ranking = base
    .map((c) => ({
      ...c,
      childPerDaycare: c.childPopulation / (c.daycareCount ?? 1),
    }))
    .sort((a, b) => a.childPerDaycare - b.childPerDaycare);

  const top15 = ranking.slice(0, 15);

  const bigCities = ranking
    .filter((c) => c.population >= 200000)
    .sort((a, b) => a.childPerDaycare - b.childPerDaycare);

  const bigTop10 = bigCities.slice(0, 10);
  const bigBottom5 = [...bigCities]
    .sort((a, b) => b.childPerDaycare - a.childPerDaycare)
    .slice(0, 5);

  const tokyoWardsInTop10 = bigTop10.filter((c) =>
    c.name.startsWith("東京都")
  ).length;

  const average =
    ranking.reduce((s, c) => s + c.childPerDaycare, 0) /
    ranking.length;

  return (
    <ArticleLayout
      title="保育園あたり子ども人口ランキング分析:東京23区と大阪府内の自治体で、なぜここまで差が開くのか"
      summary={`子ども人口は2020年（令和2年）国勢調査で、全国${ranking.length.toLocaleString()}自治体の「保育園1施設あたりの子ども人口」を比較すると、全国平均${average.toFixed(
        0
      )}人に対し、人口20万人以上の都市に絞ると東京23区が上位を独占する一方、大阪府内の自治体は施設あたりの人数が多くなる側に並ぶという、はっきりした地域差が見えてきました。`}
      heroLabel="保育園あたり子ども人口 全国1位"
      heroValue={`${top15[0].name} ${top15[0].childPerDaycare.toFixed(0)}人`}
      path="/articles/daycare-access"
      rankingLink="/ranking/daycare"
      tags={["child"]}
      publishedAt="2026-08-06"
      top3={[
        { rank: 1, name: top15[0].name, value: `${top15[0].childPerDaycare.toFixed(0)}人` },
        { rank: 2, name: top15[1].name, value: `${top15[1].childPerDaycare.toFixed(0)}人` },
        { rank: 3, name: top15[2].name, value: `${top15[2].childPerDaycare.toFixed(0)}人` },
      ]}
    >
      <ArticleDataNote slug="daycare-access" />
      <div style={box}>
        <h2>困りごとへの結論：保育園に入れるかは、施設数ではなく「同じ規模の都市同士の比べ方」で見てください</h2>
        <p>「引っ越し先で保育園に入れるだろうか」。全国を一列に並べた順位は、子どもが少ない町村ほど余裕があるという当たり前の結果になり、都市で暮らす世帯の判断には使いにくいものです。人口20万人以上の都市に絞ると、東京23区と大阪府内の自治体で大きな差が浮かび上がりました。</p>
        <p><strong>次の一手：</strong>候補地は人口規模の近い都市同士で比べ、①希望園の定員と申込倍率、②待機児童・保留児童の最新公表値、③育休明けの入園タイミングのルール、を自治体の保育課ページで確認してください。施設あたりの子ども人口は入口の目安で、入園可否そのものではありません。</p>
      </div>
      <div style={box}>
        <p style={lead}>
          保育園(保育所)1施設あたりの子ども人口は、数字が
          小さいほど、その地域の子どもの数に対して保育施設に
          余裕があることを意味します。全国
          {ranking.length.toLocaleString()}
          自治体を比較すると、全国平均は
          {average.toFixed(0)}
          人でした。ただし、この数字は単純な「保育の充実度
          ランキング」として読むと、実態を見誤ります。
        </p>
        <p style={{ marginTop: 12, color: "#4b5563" }}>
          ※基準年の注意：この記事の子ども人口は2020年（令和2年）
          国勢調査、保育所等数は2023年で、対象は
          {ranking.length.toLocaleString()}
          自治体・平均{average.toFixed(0)}人です。リンク先の
          保育園あたり子ども人口ランキングは、子ども人口を
          2025年（令和7年）国勢調査に更新しており、対象
          1,305自治体・中央値528人と、基準年も対象も平均・
          中央値の別も違うため、数値はそのまま一致しません。
          同じ自治体でも記事とランキングで値が違う場合は、
          まずこの基準年の違いによるものとして読んでください。
        </p>
      </div>

      <div style={box}>
        <h2>全自治体ランキングTOP15</h2>

        <RankingBarChart
          items={top15.map((c) => ({
            name: c.name,
            value: c.childPerDaycare,
            displayValue: `${c.childPerDaycare.toFixed(0)}人`,
          }))}
          barColor="#0891b2"
        />

        <p style={{ marginTop: 16, color: "#4b5563" }}>
          全自治体を対象にすると、上位には
          {top15
            .slice(0, 5)
            .map((c) => c.name)
            .join("・")}
          など、人口数千人規模の小さな町村が並びます。子ども
          の絶対数が少ないぶん、保育園1施設あたりの人数も
          自然と少なくなるため、これだけを見て「保育が
          充実している」と判断するのは早計です。
        </p>
      </div>

      <div style={box}>
        <h2>人口20万人以上の都市に絞ると、東京23区が上位独占</h2>

        <p>
          そこで、人口規模による差を取り除くために、人口20万人
          以上の都市{bigCities.length}
          自治体だけを抜き出して、あらためてランキングを
          作り直してみました。すると、上位10自治体のうち
          {tokyoWardsInTop10}
          自治体を東京都の特別区(
          {bigTop10
            .filter((c) => c.name.startsWith("東京都"))
            .map((c) => c.name.replace("東京都 ", ""))
            .join("・")}
          )が占めるという、明確な傾向が見えてきました。
        </p>

        <RankingBarChart
          items={bigTop10.map((c) => ({
            name: c.name,
            value: c.childPerDaycare,
            displayValue: `${c.childPerDaycare.toFixed(0)}人`,
          }))}
          barColor="#1d4ed8"
        />

        <p style={{ marginTop: 16, color: "#4b5563" }}>
          東京23区は、2010年代の「待機児童問題」を受けて、
          保育施設の整備に大規模な予算を投じてきた経緯があります。
          {bigTop10[0].name}
          は保育園1施設あたり
          {bigTop10[0].childPerDaycare.toFixed(0)}
          人と、同規模の都市の中でも際立って少ない水準です。
        </p>
      </div>

      <div style={box}>
        <h2>一方、大阪府内の都市は軒並み下位に</h2>

        <RankingBarChart
          items={bigBottom5.map((c) => ({
            name: c.name,
            value: c.childPerDaycare,
            displayValue: `${c.childPerDaycare.toFixed(0)}人`,
          }))}
          barColor="#dc2626"
        />

        <p style={{ marginTop: 16, color: "#4b5563" }}>
          対照的に、人口20万人以上の都市の中で保育園1施設
          あたりの子ども人口が最も多かったのは
          {bigBottom5[0].name}
          で、{bigBottom5[0].childPerDaycare.toFixed(0)}
          人と、東京23区の上位とは10倍以上の開きがありました。
          下位5自治体のうち{
            bigBottom5.filter((c) => c.name.startsWith("大阪府")).length
          }
          自治体が大阪府内の都市で占められており、同じ大都市
          圏でも保育施設への投資度合いには大きな差があること
          がうかがえます。
        </p>

        <PersonalNote>
          自治体職員として統計データを扱っていた立場から言うと、
          この「保育園数」という統計は少し注意が必要です。認可
          保育所・認定こども園・小規模保育事業所など、施設の
          種類によって集計対象が変わりやすく、特に大都市では
          統計の取り方次第で数字が変わる可能性があります。ただ、
          それを差し引いても、東京23区と大阪府内の自治体で
          ここまではっきり傾向が分かれるのは、単なる統計の
          ブレでは説明しきれない、実際の政策投資の差が表れて
          いるように感じます。
        </PersonalNote>
      </div>

      <div style={box}>
        <h2>都道府県単位で見ても、西高東低ならぬ「西厳しめ」の傾向</h2>

        <p>
          市区町村単位だけでなく、都道府県ごとに、対象
          自治体の値を単純平均して比較しても、興味深い傾向が
          見えてきます。対象5自治体以上ある都道府県の中で、
          保育園1施設あたりの子ども人口が少ない側は、島根県
          平均247人・高知県平均279人と少なく、熊本県平均
          407人・宮崎県平均441人が続きます。逆に多い側は
          大阪府平均2,089人・兵庫県平均1,530人・滋賀県平均
          1,165人で、特に大阪府は島根県の約8.5倍という差が
          ついています。人口減少が進む
          山陰・四国・九州の県ほど子どもの絶対数が少ないため
          単純比較には注意が必要ですが、それでも近畿圏の
          数値の高さは際立っています。
        </p>
      </div>

      <div style={box}>
        <h2>この指標を子育て世帯の引っ越し先選びにどう使うか</h2>

        <p>
          この指標を実際に住む場所選びに活かすなら、まず
          候補の自治体を人口規模でグループ分けし、同じ規模の
          自治体同士で比較することをおすすめします。人口
          5万人の町と人口100万人の政令指定都市を単純比較
          しても、子どもの絶対数が違いすぎて参考になりません。
          また、待機児童数の推移や、認可外保育施設・企業主導型
          保育事業の有無など、この指標だけでは分からない
          情報もあわせて自治体の公式サイトで確認すると、より
          実態に近い判断ができます。
        </p>
      </div>

      <div style={box}>
        <h2>保育園あたり子ども人口で誤解しやすいポイント</h2>

        <p>
          今回用いた保育園数は、政府統計に基づく特定時点の
          スナップショットであり、その後の新規開設や統廃合は
          反映されていません。また、企業主導型保育事業や
          幼稚園型認定こども園など、統計上「保育園」に分類
          されない施設で実際には保育機能を担っているケースも
          あります。ランキングの順位そのものよりも、同じ人口
          規模の自治体を比較したときの相対的な傾向として
          参考にしていただくのが良いと思います。
        </p>
      </div>

      

      <div style={box}>
        <h2>東京23区と大阪の差——「保育園あたり子ども人口」の向き</h2>
        <p>保育園あたり子ども人口は、施設1か所あたりの子どもが多いほど「混んでいる」方向の指標です。人口20万人以上の都市に絞ると東京23区が上位を占め、大阪府内の都市は軒並み下位に来ます。ただし施設の規模（定員）は自治体や園ごとに違い、子ども人口の年齢範囲も保育需要そのものではありません。施設あたりの子どもが少ない自治体でも、希望する園に入れるとは限らず、逆に混んでいる自治体でも定員の大きな園が整備されている場合があります。</p>
        <p>保育所数などの原典は<a href="https://www.e-stat.go.jp/" target="_blank" rel="noopener noreferrer" style={link}>e-Stat</a>の社会・人口統計体系などで確認できます。入園の可否を決めるのは自治体の利用調整であり、待機児童数と年齢別の空き状況が一次情報です。統計の順位と入園の実感がずれるのは、そのためです。</p>
        <p>子育て世帯の手順は、①この指標で需給の緊張感を掴む、②候補自治体の待機児童数と入園案内を確認する、③自宅と職場からの送迎時間を実測する、④小規模保育から認可園への移行など制度の段取りを聞く、の順です。順位は候補を絞る入口で、最終判断は自治体の窓口情報と現地確認で決まります。</p>
              <p>都道府県単位で見ても、保育の需給の緊張感には地域差があります。ただし県平均は県内の都市部の状況を薄めてしまうため、実際に住む自治体の数字と窓口情報が優先です。この指標を引っ越し先選びに使う場合は、施設あたりの子ども人口で緊張感を掴み、待機児童数で実態を確認し、送迎の動線で最終判断する、という三段構えが有効です。保育の入りやすさは年度や年齢（0歳児か3歳児か）でも変わるため、希望する入園時期に合わせた確認が必要です。数字は不安を減らす道具であり、順位で街を切り捨てる道具ではありません。</p>
      </div>
<div style={box}>
        <h2>保育園あたり子ども人口の要点を振り返る</h2>

        <p>
          保育園1施設あたりの子ども人口は、人口規模の異なる
          自治体を単純に並べると「子どもが少ない町村ほど
          余裕がある」という当たり前の結果になります。しかし
          同じ人口規模の都市だけで比較することで、その自治体が
          どれだけ保育施設に予算と人員を投じてきたかという、
          政策的な差がはっきりと浮かび上がってきます。子育て
          世帯が引っ越し先を検討する際は、この指標を都市の
          人口規模でグループ分けしたうえで見比べることを
          おすすめします。
        </p>

        <p style={{ color: "#4b5563" }}>
          ※リンク先のランキングは子ども人口2025年（令和7年）
          国勢調査・対象1,305自治体・中央値528人で、この記事
          （子ども人口2020年・対象{ranking.length.toLocaleString()}
          自治体・平均{average.toFixed(0)}人）とは基準年が
          違うため、同じ自治体でも数値が一致しません。
        </p>
        <p>
          <Link prefetch={false} href="/ranking/daycare" style={link}>
            保育園あたり子ども人口ランキング（子ども人口2025年基準）を見る
          </Link>
          {" ｜ "}
          <Link prefetch={false} href="/articles/child-top50" style={link}>
            子ども人口ランキング分析を見る
          </Link>
          {" ｜ "}
          <Link prefetch={false} href="/articles/household-analysis" style={link}>
            単独世帯割合ランキング分析を見る
          </Link>
          {" ｜ "}
          <Link prefetch={false} href="/articles/young-family-attractiveness-index" style={link}>
            子育て世代吸引力指数(複合指数)を見る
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
