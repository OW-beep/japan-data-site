import Link from "next/link";
import ArticleDataNote from "@/lib/ArticleDataNote";
import { getMunicipalities } from "@/lib/municipalities";
import { getPrefectureStats } from "@/lib/prefectureStats";
import ArticleLayout from "@/components/ArticleLayout";
import JsonLd from "@/components/JsonLd";

export const metadata = {
  alternates: { canonical: "/articles/crime-rate-analysis" },
  title: "刑法犯認知件数ランキング分析｜大阪府が突出、都市化との関係を検証",
  description:
    "都道府県別の刑法犯認知件数(人口千人あたり)を分析。大阪府が全国最多で、人口密度との相関係数は0.43。都市化が進むほど犯罪機会も増える傾向を、本サイトの人口密度データと掛け合わせて検証します。",
};

function corr(xs: number[], ys: number[]) {
  const n = xs.length;
  const mx = xs.reduce((s, v) => s + v, 0) / n;
  const my = ys.reduce((s, v) => s + v, 0) / n;
  const cov = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0);
  const sx = Math.sqrt(xs.reduce((s, x) => s + (x - mx) ** 2, 0));
  const sy = Math.sqrt(ys.reduce((s, y) => s + (y - my) ** 2, 0));
  return cov / (sx * sy);
}

export default function Page() {
  const prefStats = getPrefectureStats().filter(
    (r) => r.stats.crimeRate != null
  );

  const cityBase = getMunicipalities().filter(
    (c) => c.population >= 3000 && c.populationDensity != null && c.area
  );
  const areaTotal = new Map<string, number>();
  const popTotal = new Map<string, number>();
  cityBase.forEach((c) => {
    const pref = c.name.split(" ")[0];
    areaTotal.set(pref, (areaTotal.get(pref) ?? 0) + (c.area ?? 0));
    popTotal.set(pref, (popTotal.get(pref) ?? 0) + c.population);
  });

  const merged = prefStats
    .filter((r) => areaTotal.has(r.pref))
    .map((r) => ({
      pref: r.pref,
      crimeRate: r.stats.crimeRate ?? 0,
      year: r.stats.crimeRateYear,
      density: (popTotal.get(r.pref) ?? 0) / (areaTotal.get(r.pref) ?? 1),
    }));

  const densities = merged.map((m) => m.density);
  const crimes = merged.map((m) => m.crimeRate);
  const correlation = corr(densities, crimes);

  const ranked = [...merged].sort((a, b) => b.crimeRate - a.crimeRate);
  const top10 = ranked.slice(0, 10);
  const bottom5 = ranked.slice(-5).reverse();

  const year = top10[0]?.year?.slice(0, 4);

  const faq = [
    {
      q: "刑法犯認知件数(人口千人あたり)が最も多い都道府県はどこですか？",
      a: `大阪府(${top10[0].crimeRate})です。2位の群馬県、3位の茨城県を大きく引き離しています。`,
    },
    {
      q: "犯罪率は人口密度と関係がありますか？",
      a: `一定の相関があります。相関係数は${correlation.toFixed(
        2
      )}で、人口密度が高い(都市化が進んでいる)都道府県ほど犯罪率も高い傾向が見られました。人や物が集まる都市部ほど、犯罪の機会自体が増えやすいという一般的な傾向を裏付けています。`,
    },
    {
      q: "犯罪率が最も低い都道府県はどこですか？",
      a: `岩手県(${bottom5[0].crimeRate})です。秋田県・山形県など、東北地方の県が下位に並んでいます。`,
    },
  ];

  return (
    <ArticleLayout
      title="刑法犯認知件数ランキング分析：大阪府が突出、都市化との関係を検証"
      summary={`都道府県別の刑法犯認知件数(人口千人あたり)を分析すると、大阪府が全国最多の${top10[0].crimeRate}でした。人口密度との相関係数は${correlation.toFixed(
        2
      )}で、都市化が進むほど犯罪率も高くなる傾向が見られました。`}
      heroLabel="刑法犯認知件数 全国1位"
      heroValue={`${top10[0].pref} ${top10[0].crimeRate}`}
      rankingLink="/ranking/crime-rate"
      path="/articles/crime-rate-analysis"
      tags={["population"]}
      publishedAt="2026-09-03"
      top3={[
        { rank: 1, name: top10[0].pref, value: `${top10[0].crimeRate}` },
        { rank: 2, name: top10[1].pref, value: `${top10[1].crimeRate}` },
        { rank: 3, name: top10[2].pref, value: `${top10[2].crimeRate}` },
      ]}
    >
      <ArticleDataNote slug="crime-rate-analysis" />
      <div style={box}>
        <p style={lead}>
          総務省「社会・人口統計体系」({year}年度)をもとに、
          都道府県別の刑法犯認知件数(人口千人あたり)を
          分析しました。この統計を、本サイトが持つ市区町村
          単位の人口密度データと掛け合わせることで、犯罪率と
          都市化の関係を検証します。
        </p>
      </div>

      <div style={box}>
        <h2>大阪府が突出、上位は都市部・関東周辺に集中</h2>

        <p>
          1位は大阪府({top10[0].crimeRate})で、2位の群馬県
          ({top10[1].crimeRate})、3位の茨城県
          ({top10[2].crimeRate})を大きく引き離しています。
          上位には埼玉県・兵庫県など、大都市圏に含まれる、
          または隣接する都道府県が目立ちます。
        </p>
      </div>

      <div style={box}>
        <h2>人口密度との相関は中程度</h2>

        <p>
          都道府県内の人口密度(市区町村データを集計)と
          犯罪率の相関係数は{correlation.toFixed(2)}でした。
          明確な相関ではあるものの、完全に一致するわけでは
          ありません。群馬県・茨城県のように、人口密度が
          突出して高いわけではないのに犯罪率が上位に入る
          県もあり、都市化以外の要因(幹線道路沿いの広域
          からの人の流入など)も影響していると考えられます。
        </p>
      </div>

      <div style={box}>
        <h2>犯罪率が低いのは東北地方</h2>

        <p>
          下位には岩手県({bottom5[0].crimeRate})・
          秋田県・山形県など、東北地方の県が並びます。
          地方ブロック格差レポートで見た、東北地方の
          人口密度の低さ・都市化の度合いの低さと、
          今回の犯罪率の低さは、方向性が一致しています。
        </p>
      </div>

      <div style={box}>
        <h2>刑法犯認知件数の数字の限界と、確かめ方</h2>

        <p>
          刑法犯認知件数は、犯罪の発生件数そのものであり、
          住民の体感治安や、検挙率とは別の指標です。また
          都道府県単位のデータのため、同じ県内でも都市部と
          郊外で実際の治安には大きな差がある可能性が
          あります。
        </p>
      </div>

      <div style={box}>
        <h2>例外から見る：密度が高くても低く、密度が低くても高い県</h2>
        <p>
          相関係数{correlation.toFixed(2)}という中程度の関係の裏側には、
          はっきりした例外があります。神奈川県は人口密度が東京都・大阪府に
          次いで高い水準(1km²あたり約3,822人)でありながら、犯罪率は
          {merged.find((m) => m.pref === "神奈川県")?.crimeRate}で47都道府県の
          中ほどより下です。京都府も密度約576人に対して犯罪率は4.69と
          落ち着いています。逆に群馬県(密度約325人で犯罪率7.01)や
          茨城県(約470人で7.00)、岐阜県(約194人で6.17)は、密度が
          突出して高いわけではないのに上位に入ります。北海道と岩手県は
          どちらも密度約79人ですが、犯罪率は4.37と2.46で約1.8倍の差が
          あります。密度だけでは説明できない部分が、かなり大きいのです。
        </p>
        <p>
          理由の一つは、刑法犯認知件数が「警察が認知した件数」だという
          ことです。万引きや自転車盗のような機会型の犯罪は、商業施設や
          駅前に人が集まる場所で起きやすく、被害に遭うのは住民とは
          限りません。分母は住民人口なので、買い物客や通勤者が多い県ほど
          数値が押し上がりやすくなります。届け出のされやすさや警察の
          活動量でも件数は動くため、「認知件数が多い＝住民が日常的に
          危険」という読み方はできません。
        </p>
        <p>
          住む街を選ぶ判断材料にするなら、県の平均値ではなく、
          市区町村単位の発生状況や、罪種ごとの内訳を見ることが大切です。
          同じ県内でも繁華街と住宅街では件数の出方がまったく違いますし、
          子どもの通学で気になるのは総件数よりも、通学路周辺の
          不審者情報や街灯・見通しといった具体的な条件です。
          この記事の数字は、都市化と犯罪機会の関係を見るためのもので、
          個々の街の治安を格付けするものではありません。
        </p>
      </div>

      <div style={box}>
        <h2>Q&amp;A：犯罪率ランキングについてよくある質問</h2>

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
        <h2>大阪府の突出と群馬県・茨城県の例外——密度だけでは説明できない犯罪率</h2>
        <p>刑法犯認知件数で大阪府が2位の群馬県、3位の茨城県を大きく引き離して突出している一方、人口密度との相関係数は0.43と中程度にとどまります。群馬県や茨城県のように、人口密度が突出して高いわけではないのに犯罪率が上位に入る県があることが、相関を弱めている理由の一つです。幹線道路沿いの広域からの人の流入など、住民の密度とは別の要因が影響していると考えられます。犯罪の発生地と、加害者・被害者の居住地が一致するとは限らない点も、この指標の性格です。</p>
        <p>下位に岩手県・秋田県・山形県など東北地方の県が並ぶことは、地方ブロック格差レポートで見た人口密度の低さや都市化の度合いの低さと方向が一致します。ただし認知件数は警察が把握した件数であり、住民の体感治安や検挙率とは別の指標です。都道府県単位のデータでは、同じ県内でも都市部と郊外の差は見えません。引っ越し先の治安を考える材料にするなら、県全体の傾向を入口にして、市区町村単位の情報や現地の様子で確かめる順序が現実的です。</p>
        <p>認知件数の内訳を見ることも大切です。刑法犯には窃盗犯が大きな割合を占めるため、自転車盗や万引きの多寡が県全体の犯罪率を左右する場合があります。粗暴犯や凶悪犯の割合は県ごとに異なり、住民の体感治安に近いのはそちらの側面かもしれません。大阪府の突出した数値も、罪種の内訳を分けて初めて意味がはっきりします。また、認知件数は被害の届け出や警察の取り締まりの姿勢にも影響されるため、実際の犯罪発生そのものと完全には一致しません。人口密度との相関0.43という関係は、都市化に伴う犯罪機会の増加を示唆しますが、個々の県の順位を密度だけで説明することはできません。治安の判断は、罪種別の内訳と市区町村単位の情報をあわせて行ってください。</p>
        <ol>
          <li>犯罪率の順位を見たら、人口密度の順位と並べて、密度で説明できる県か例外の県かを分ける</li>
          <li>例外の県では、幹線道路や商業集積など人の流入要因を調べる</li>
          <li>認知件数と検挙率を混同していないか確認する</li>
          <li>候補地では県単位ではなく、市区町村単位の情報と現地確認で判断する</li>
        </ol>
        <p>刑法犯認知件数の原典は警察庁の犯罪統計です。罪種別の内訳も公表されているため、窃盗が多いのか粗暴犯が多いのかまで分けて確認できます。</p>
        <p>出典の確認先：<a href="https://www.npa.go.jp/publications/statistics/crime/index.html" target="_blank" rel="noopener noreferrer" style={link}>警察庁 犯罪統計</a></p>
      </div>

<div style={box}>
        <h2>刑法犯認知件数、数字の先にあるもの</h2>

        <p>
          犯罪率は都市化との一定の相関が確認できましたが、
          完全に説明できるものではなく、地域ごとの個別
          事情も影響しています。平均年収ランキング分析の
          記事とあわせて読むことで、経済活動の活発さと
          治安の関係もより立体的に見えてきます。
        </p>

        <p>
          <Link prefetch={false} href="/ranking/crime-rate" style={link}>
            刑法犯認知件数ランキングを見る
          </Link>
          {" ｜ "}
          <Link prefetch={false} href="/articles/prefecture-income-analysis" style={link}>
            都道府県別平均年収ランキング分析を見る
          </Link>
          {" ｜ "}
          <Link prefetch={false} href="/articles/traffic-accident-analysis" style={link}>
            交通事故発生件数ランキング分析を見る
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
