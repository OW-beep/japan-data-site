import Link from "next/link";
import ArticleDataNote from "@/lib/ArticleDataNote";
import ArticleLayout from "@/components/ArticleLayout";
import RankingBarChart from "@/components/RankingBarChart";
import JsonLd from "@/components/JsonLd";
import CompareCTA from "@/components/CompareCTA";
import { getCapitalElevationRanking } from "@/lib/capitalElevation";

export const metadata = {
  alternates: { canonical: "/articles/capital-elevation-analysis" },
  title: "県庁所在地の標高ランキング｜1位は長野市371.5m、上位3市はすべて盆地だった",
  description:
    "47都道府県庁所在地の標高ランキング。1位は長野市（371.5m）。上位3市（長野・甲府・山形）はいずれも盆地の都市です。なぜ盆地の県庁所在地が高いのかを地形から読み解きます。",
};

export default function Page() {
  const ranking = getCapitalElevationRanking();
  const top12 = ranking.slice(0, 12);
  const bottom10 = ranking.slice(-10);
  const average =
    ranking.reduce((s, c) => s + c.elevationM, 0) / ranking.length;

  const faq = [
    {
      q: "都道府県庁所在地の標高で1位はどこですか？",
      a: `${ranking[0].pref}${ranking[0].city}で、標高371.5mです。日本アルプスに囲まれた長野盆地に位置しています。`,
    },
    {
      q: "なぜ上位の県庁所在地には盆地の都市が多いのですか？",
      a: "長野市・甲府市・山形市はいずれも、周囲を山に囲まれた盆地に発達した城下町です。盆地は水資源が豊富で農業に適し、周囲の山地からの交通の要衝にもなりやすいため、古くから人が集まり、都市として発展しやすい地形だったと考えられます。",
    },
    {
      q: "標高が最も低い県庁所在地はどこですか？",
      a: `${ranking[ranking.length - 1].pref}${
        ranking[ranking.length - 1].city
      }で、標高${ranking[ranking.length - 1].elevationM}mです。港湾都市として発展した県庁所在地の多くは、海に近い低地に位置しています。`,
    },
  ];

  return (
    <ArticleLayout
      title="都道府県庁所在地 標高ランキング分析｜上位3県はすべて「盆地」の都市"
      summary={`国土地理院のデータで47都道府県庁所在地の標高を比較すると、平均は${average.toFixed(
        1
      )}mでした。上位3県(長野市・甲府市・山形市)は、いずれも周囲を山に囲まれた「盆地」の都市という共通点がありました。`}
      heroLabel="都道府県庁所在地の平均標高"
      heroValue={`${average.toFixed(1)}m`}
      rankingLink="/ranking/capital-elevation"
      path="/articles/capital-elevation-analysis"
      tags={["population"]}
      publishedAt="2026-09-13"
      top3={top12.slice(0, 3).map((c, i) => ({
        rank: i + 1,
        name: `${c.pref} ${c.city}`,
        value: `${c.elevationM}m`,
      }))}
    >
      <ArticleDataNote slug="capital-elevation-analysis" />
      <div style={box}>
        <h2>標高TOP12</h2>

        <p>
          国土地理院「都道府県の庁舎及び東西南北端点の経緯度」データを
          もとに、47都道府県庁所在地の標高を比較しました。平均は
          {average.toFixed(1)}mですが、最も高い長野市と最も低い長崎市
          では、実に180倍近い差があります。
        </p>

        <RankingBarChart
          items={top12.map((c) => ({
            name: `${c.pref} ${c.city}`,
            value: c.elevationM,
            displayValue: `${c.elevationM}m`,
          }))}
        />
      </div>

      <div style={box}>
        <h2>上位3県は、すべて「盆地」の都市</h2>

        <p>
          1位の長野市(371.5m)、2位の甲府市(270.4m)、3位の山形市
          (198.6m)には、共通点があります。いずれも、周囲を山に
          囲まれた「盆地」に発達した城下町だということです。
        </p>

        <div className="pull-note">
          <span className="stat-chip">長野盆地(長野市)</span>
          <span className="stat-chip">甲府盆地(甲府市)</span>
          <span className="stat-chip">山形盆地(山形市)</span>
          <br style={{ display: "block", marginBottom: 8 }} />
          盆地は周囲の山地からの水資源に恵まれ、農業に適した
          土地であると同時に、山を越える交通路が集まる要衝にも
          なりやすい地形です。城下町として発展した都市の多くが
          盆地に位置しているのは、決して偶然ではありません。
        </div>

        <p>
          4位の盛岡市(128.3m)、6位の前橋市(108.4m)も、内陸に
          位置する都市です。標高の高い県庁所在地の多くが、海から
          離れた内陸県に集中していることが分かります。
        </p>
      </div>

      <div style={box}>
        <h2>標高が低いのは、港湾都市</h2>

        <p>
          逆に標高が低い県庁所在地は、古くから港として栄えた
          都市が中心です。
        </p>

        <div style={{ margin: "12px 0" }}>
          {bottom10.map((c) => (
            <span className="stat-chip" key={c.pref}>
              {c.pref} {c.city}({c.elevationM}m)
            </span>
          ))}
        </div>

        <p>
          最も低い{ranking[ranking.length - 1].pref}
          {ranking[ranking.length - 1].city}(
          {ranking[ranking.length - 1].elevationM}m)をはじめ、
          神奈川県横浜市(2.5m)、青森県青森市(2.6m)など、いずれも
          港を中心に発展してきた都市です。人口の多い大都市である
          東京都(新宿区、34.9m)や大阪府(大阪市、15.5m)も、実は
          そこまで標高が高くありません。都市の規模と標高には、
          直接の関係がないことが分かります。
        </p>
      </div>

      <div style={box}>
        <h2>例外から見る：標高は「都市の成り立ち」を読む数字</h2>
        <p>
          47都道府県庁所在地のうち、標高100mを超えるのは長野市・甲府市・
          山形市・盛岡市(128.3m)・宇都宮市(120.9m)・前橋市(108.4m)の
          6市だけです。反対に10m未満が23市あり、中央値は名古屋市の
          10.7mです。平均が約{average.toFixed(1)}mと高く見えるのは、
          長野市371.5mのような突出した値に引っ張られているためで、
          「県庁所在地はだいたい海抜数十m」というイメージとはかなり違います。
          大津市(94.4m)は琵琶湖畔、奈良市(93.1m)は奈良盆地と、
          上位のすぐ下にも内陸の地形が並びます。
        </p>
        <p>
          港湾都市でも一様ではありません。神戸市は28.5mで、横浜市2.5mや
          青森市2.6mの10倍以上あります。背後に山が迫る神戸では、
          庁舎のある場所自体が少し高くなっているわけです。仙台市47.5mと
          京都市47.6m、新潟市と松江市はどちらも3.4m、鳥取市と鹿児島市は
          どちらも4.8mと、離れた都市同士で偶然ほぼ同じ値になる例もあります。
        </p>
        <p>
          住まい選びで注意したいのは、この数字が「庁舎のある1地点」の
          標高だということです。長野市全体が371.5mの高さにあるわけではなく、
          河川沿いの低い土地もあれば、横浜市のように庁舎は2.5mでも
          丘陵地の住宅地ははるかに高い場所もあります。浸水リスクを
          判断する材料として使うなら、標高ランキングではなく、
          住みたい住所ごとのハザードマップと標高を確かめるのが正確です。
          このランキングが本当に教えてくれるのは、盆地の城下町か、
          港町か、湖畔かという、都市が育った地形の違いです。
        </p>
      </div>

      

      <div style={box}>
        <h2>標高371.5mの長野市——数字は「都市の成り立ち」を読む手がかり</h2>
        <p>県庁所在地の標高1位は長野市（371.5m）で、上位3市（長野・甲府・山形）はいずれも盆地の都市です。逆に標高が低いのは港湾都市に多く、城下町・港町・盆地の中心といった成り立ちの違いが標高に表れています。ただし標高は測定地点の値であり、市域全体の高さではありません。山地を含む市では、中心部の標高と市域の最高地点は大きく違います。</p>
        <p>災害リスクの確認には標高だけでなく、国土地理院の<a href="https://disaportal.gsi.go.jp/" target="_blank" rel="noopener noreferrer" style={link}>ハザードマップポータルサイト</a>で洪水・土砂災害の想定区域を見る必要があります。標高が高いことは水害に強いことを意味せず、盆地では河川の氾濫や内水のリスクが別にあります。逆に標高の低い港湾都市でも、堤防や排水の整備状況で条件は変わります。</p>
        <p>読み方の手順は、①標高で都市の地形タイプ（盆地・平野・港湾）を把握する、②気候（雪・暑さ・霧）との関係を考える、③災害はハザードマップで住所単位に確認する、④坂の多さなど日常の移動条件を現地で見る、の順です。標高の順位自体に優劣はなく、地形が暮らしにどう効くかを読むための入口です。</p>
              <p>標高の低い港湾都市では、海に近いことの利点（物流・観光）と、水害や高潮への備えが表裏一体です。盆地の都市では、夏の暑さや冬の冷え込み、霧の発生など、標高と地形が気候に表れます。標高は単独では暮らしの良し悪しを決めませんが、気候・災害・交通の条件を考える起点になります。移住候補地では、標高の数字に加えて、坂の多さ、雪の量、河川との距離を現地で確かめることが大事です。県庁所在地という同じ役割の都市同士でも、地形の条件はこれだけ違うというのが、このランキングの読みどころです。</p>
              <p>標高の順位は、都市の成り立ちを読む入口です。盆地の県庁所在地は内陸の交通と農業の中心として育ち、港湾都市は海運の結節点として育ちました。同じ「県庁所在地」という役割でも、地形が違えば気候も災害の備えも産業の姿も違います。候補地の地形条件は、標高の数字から入って、ハザードマップと現地確認で仕上げるのが確実な手順です。</p>
              <p>最後に、標高は測定地点の値であることを改めて確認してください。市役所や県庁の所在地の標高と、実際に住む場所の標高は違う場合があります。候補地の住所単位で標高とハザードマップを確認することが、数字を暮らしの判断に変える最後の一手です。</p>
      </div>
<div style={box}>
        <h2>Q&amp;A：県庁所在地の標高についてよくある質問</h2>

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
        <h2>県庁所在地の標高、結局どう読めばよいか</h2>

        <p>
          都道府県庁所在地の標高を比較すると、盆地に発達した内陸の
          城下町(長野市・甲府市・山形市)と、港を中心に発展した
          臨海都市(長崎市・横浜市)という、日本の都市が歩んできた
          2つの発展パターンが、標高という一つの数字からも見えて
          きます。
        </p>

        <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 16 }}>
          出典：国土地理院「都道府県の庁舎及び東西南北端点の経緯度
          (世界測地系)」(約5m四方間隔の航空レーザ測量、誤差0.3m以内)
        </p>

        <p>
          <Link prefetch={false} href="/ranking/capital-elevation" style={link}>
            都道府県庁所在地 標高ランキングを見る
          </Link>
          {" ｜ "}
          <Link prefetch={false} href="/articles/prefectural-capital-population" style={link}>
            県庁所在地の人口を比較した記事
          </Link>
        </p>

        <CompareCTA />
      </div>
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
