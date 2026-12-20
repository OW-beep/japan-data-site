import { getMunicipalities } from "@/lib/municipalities";
import ArticleDataNote from "@/lib/ArticleDataNote";
import ArticleLayout from "@/components/ArticleLayout";
import RankingBarChart from "@/components/RankingBarChart";
import PersonalNote from "@/components/PersonalNote";
import BookRecommendation from "@/components/BookRecommendation";
import JsonLd from "@/components/JsonLd";
import { BOOKS } from "@/lib/amazonBooks";
import Link from "next/link";


export const metadata = {
  alternates: { canonical: "/articles/finance-analysis" },
  title: "財政力指数1位は飛島村2.02｜小さな村が上位に並ぶ理由とランキング分析",
  description:
    "財政力指数ランキング1位は、愛知県・飛島村の2.02。なぜ大都市ではなく小さな自治体が上位に並ぶのか。原発・工場立地と自治体財政の関係を、全自治体のデータから分析します。",
};

export default function Page() {
  const ranking = getMunicipalities()
    .filter((c) => c.financeIndex != null)
    .sort((a, b) => (b.financeIndex ?? 0) - (a.financeIndex ?? 0));

  const top15 = ranking.slice(0, 15);
  const bottom10 = ranking.slice(-10).reverse();

  const average =
    ranking.reduce((s, c) => s + (c.financeIndex ?? 0), 0) /
    ranking.length;

  const over1 = ranking.filter((c) => (c.financeIndex ?? 0) >= 1)
    .length;

  const rokkasho = ranking.find((c) => c.name.includes("六ヶ所村"));
  const tomari = ranking.find(
    (c) => c.name.includes("泊村") && c.name.includes("北海道")
  );

  const faq = [
    {
      q: "財政力指数とは何ですか？",
      a: "財政力指数は、自治体が自前の税収だけで行政サービスをどれだけまかなえるかを示す指標です。総務省の定義では、標準的な地方税収の見込み額(基準財政収入額)を、標準的な行政サービスに必要な経費の見込み額(基準財政需要額)で割った過去3年間の平均値として算出されます。1.0を超えると、地方交付税を受け取らない「不交付団体」になります。",
    },
    ...(rokkasho
      ? [
          {
            q: "青森県六ヶ所村の財政力指数はいくつですか？",
            a: `青森県六ヶ所村の財政力指数は${rokkasho.financeIndex?.toFixed(
              2
            )}で、全国平均(${average.toFixed(
              2
            )})を大きく上回っています。使用済み核燃料の再処理工場をはじめとする原子力関連施設が立地しており、固定資産税収入や電源三法交付金が財政力を押し上げる要因になっています。`,
          },
        ]
      : []),
    ...(tomari
      ? [
          {
            q: "北海道泊村の財政力指数はいくつですか？",
            a: `北海道泊村の財政力指数は${tomari.financeIndex?.toFixed(
              2
            )}です。人口1,600人ほどの小さな村ですが、北海道電力泊原子力発電所が立地しており、六ヶ所村と同様に原子力関連の税収・交付金が財政力の高さにつながっています。`,
          },
        ]
      : []),
    {
      q: "財政力指数はどこで確認できますか？",
      a: "本サイトの財政力指数ランキングで、全国の自治体を指数の高い順に確認できます。この記事の冒頭にあるTOP15のグラフでも、上位自治体の顔ぶれを一覧できます。",
    },
  ];

  return (
    <ArticleLayout
      title="財政力指数ランキング分析：なぜ小さな村が全国トップなのか"
      summary="財政力指数の全国1位は、人口4,600人ほどの愛知県飛島村。大都市ではなく、なぜ小さな村がトップに立つのか。ランキング上位の顔ぶれから、その理由を読み解きます。"
      heroLabel="全国平均財政力指数"
      heroValue={average.toFixed(2)}
      path="/articles/finance-analysis"
      rankingLink="/ranking/finance"
      tags={["finance"]}
      publishedAt="2026-04-10"
      top3={[
        {
          rank: 1,
          name: top15[0].name,
          value: top15[0].financeIndex?.toFixed(2) ?? "",
        },
        {
          rank: 2,
          name: top15[1].name,
          value: top15[1].financeIndex?.toFixed(2) ?? "",
        },
        {
          rank: 3,
          name: top15[2].name,
          value: top15[2].financeIndex?.toFixed(2) ?? "",
        },
      ]}
    >
      <ArticleDataNote slug="finance-analysis" />
      <div style={box}>
        <h2>財政力指数TOP15</h2>

        <RankingBarChart
          items={top15.map((c) => ({
            name: c.name,
            value: c.financeIndex ?? 0,
            displayValue: (c.financeIndex ?? 0).toFixed(2),
          }))}
        />
      </div>

      <div style={box}>
        <h2>1位は人口約4,600人の村</h2>

        <p>
          財政力指数(自治体が自前の税収だけで行政サービスを
          どれだけまかなえるかを示す指数)の全国1位は、
          {top15[0].name}
          で、指数は{top15[0].financeIndex?.toFixed(2)}
          です。名古屋市に隣接するこの村は、人口こそ多くありませんが、
          臨海部に立地する企業の工場・倉庫群から得られる固定資産税
          収入が突出しており、全国平均({average.toFixed(2)})の
          4倍以上という、他に類を見ない水準になっています。
          総務省の統計では、財政力指数が1.0を超えると地方交付税を
          受け取らない「不交付団体」となりますが、今回集計した
          全国{ranking.length.toLocaleString()}
          自治体のうち、1.0を超えているのはわずか
          {over1}
          自治体、全体の
          {((over1 / ranking.length) * 100).toFixed(1)}
          %にとどまります。
        </p>
      </div>

      <div style={box}>
        <h2>上位に並ぶ、原子力発電所の立地自治体</h2>

        <p>
          TOP15を見ていくと、原子力関連施設が立地する自治体が
          複数ランクインしていることに気づきます。
        </p>

        <div style={{ margin: "12px 0 16px" }}>
          <span className="stat-chip">青森県 六ヶ所村</span>
          <span className="stat-chip">北海道 泊村</span>
          <span className="stat-chip">福島県 大熊町</span>
          <span className="stat-chip">茨城県 東海村</span>
          <span className="stat-chip">新潟県 刈羽村</span>
        </div>

        <p>
          これは偶然ではありません。国立国会図書館の調査資料によれば、
          原子力発電所などの立地自治体には、発電所の固定資産税収入に
          加えて、電源開発促進税を財源とする「電源三法交付金」が
          長期間にわたって交付される仕組みがあります。電気事業連合会の
          解説でも、発電所の運転開始後は固定資産税をはじめとする税収が
          長期間にわたって自治体に入り続けるとされています。
        </p>

        <div className="pull-note">
          福島県大熊町が上位に入っている点は、特に印象的です。
          東京電力福島第一原発の事故により長期の避難を余儀なくされた
          町ですが、原子力政策担当室の資料によれば、原子力災害からの
          復興を支援する特別措置法に基づき、復興関連の財政支援や
          固定資産税収入が、財政指標を押し上げる要因になっていると
          考えられます。
        </div>

        <p>
          財政力指数の高さは、必ずしも自治体が「豊か」であることを
          意味するのではなく、その背景にある特殊な事情まで読み解く
          必要があることを、この事例は物語っています。
        </p>
      </div>

      <div style={box}>
        <h2>もう一つの顔ぶれ：高級リゾート地と製造業のまち</h2>

        <p>
          上位にはもう二つの系統があります。一つは長野県軽井沢町・
          神奈川県箱根町といった別荘・リゾート地です。
          別荘やホテルなど資産価値の高い不動産が多く立地することで、
          固定資産税収入が住民数の割に大きくなる傾向があります。
          もう一つは、愛知県みよし市・豊田市に代表される自動車
          産業の集積地です。大手製造業の工場や関連企業からの
          法人住民税・固定資産税が、自治体の税収基盤を厚くして
          います。千葉県浦安市や東京都武蔵野市のように、都心への
          アクセスの良さから地価が高く、個人所得水準の高い住民が
          多い自治体も、同様の理由で上位に入っています。
        </p>
      </div>

      <div style={box}>
        <h2>財政力指数が低いことは「悪いこと」ではない</h2>

        <p>
          財政力指数が低い自治体の多くは、鹿児島県三島村・
          十島村、沖縄県渡名喜村など、離島や山間部の小規模な
          自治体です。人口が少なく産業基盤も限られるため、
          自主財源だけで行政サービスをまかなうことは構造的に
          難しくなります。ただし、総務省の地方交付税制度は、
          まさにこうした財政力の弱い自治体の財源を国が補い、
          全国どこでも一定水準の行政サービスを受けられるようにする
          ための仕組みです。財政力指数が低いことは、住民サービスの
          質の低さを直接意味するわけではなく、税源の少なさを
          国の制度で補完しているかどうかの違いだと理解するのが
          適切です。
        </p>
      </div>

      <div style={box}>
        <h2>財政力指数をどう活用するか</h2>

        <p>
          財政力指数は、移住先を検討する際の判断材料としても
          しばしば参照されます。財政力指数が低い自治体では、
          将来的に公共施設の統廃合や、住民サービスの見直しが
          行われる可能性が相対的に高いという指摘もあります。
          ただし、財政力指数だけで自治体の将来性を判断するのは
          早計です。今回見たように、指数が高い自治体の中には
          原発や工場といった特定の産業に依存しているケースも
          あり、その産業の将来性次第では、財政力指数が
          今後大きく変動する可能性もあります。
        </p>

        <p>
          財政力指数は、あくまで「現時点での自主財源の豊かさ」を
          示す一つの指標です。
        </p>

        <PersonalNote>
          自治体職員として財政関連の資料を扱っていたときに感じて
          いたのですが、財政力指数が高くても安心とは限りません。
          水道管や庁舎、学校といった公共施設の老朽化に伴う
          更新費用(将来負担)は、指数そのものには表れにくい
          コストです。逆に指数がそれほど高くなくても、施設の
          更新計画を早くから進めてきた自治体は、実態としては
          手堅い財政運営をしていることもあります。数字だけで
          「この自治体は安泰/危ない」と判断するのは、行政の
          現場感覚からするとやや危ういと感じます。
        </PersonalNote>
      </div>

      

      <div style={box}>
        <h2>飛島村2.02——財政力指数1位が小さな村である理由</h2>
        <p>財政力指数1位は愛知県飛島村の2.02で、人口約4,600人の村です。上位には原子力発電所の立地自治体、高級リゾート地、製造業のまちが並びます。財政力指数は基準財政収入額を基準財政需要額で割った値で、人口が少なくても大きな税源があれば高くなります。逆に指数が控えめな自治体は、地方交付税で財源が補われる仕組みの中にあり、それ自体は制度の前提です。指数の低さを自治体の努力不足と読むことはできません。</p>
        <p>財政指標の原典は総務省「地方財政状況調査」で、関連資料は<a href="https://www.soumu.go.jp/iken/jokyo_chousa_shiryo.html" target="_blank" rel="noopener noreferrer" style={link}>総務省の市町村財政関係資料</a>からたどれます。財政力指数は3か年平均で算出されるため、単年の好不調では大きく動きません。経常収支比率や実質公債費比率と重ねると、財源の余裕と支出の硬さの両面が見えます。</p>
        <p>活用の手順は、①財政力指数で財源の土台の厚みを見る、②上位自治体は税源の中身（立地施設・産業）を確認する、③経常収支比率で支出の自由度を重ねる、④住民サービスの中身は自治体の予算・決算資料で確かめる、の順です。指数は自治体の「お財布の構造」を示す数字で、暮らしの良し悪しの順位ではありません。</p>
      </div>
<div style={box}>
        <h2>Q&amp;A：財政力指数についてよくある質問</h2>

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
        <h2>財政力指数の計算方法</h2>

        <p>
          財政力指数は、総務省の定義によれば「基準財政収入額」
          (標準的な地方税収の見込み額)を「基準財政需要額」
          (標準的な行政サービスの提供に必要な経費の見込み額)で
          割った数値の、過去3年間の平均値として算出されます。
          単年の数値だけで判断すると、大型施設の完成や企業の
          撤退などによる一時的な変動に影響されやすいため、
          3年平均を用いることで、より安定的に自治体の財政力を
          比較できるようになっています。本サイトのランキングも、
          この総務省の算定方法にもとづくデータを使用しています。
        </p>

        <BookRecommendation books={[BOOKS.jichitaiZaisei]} />

        <p>
          <Link prefetch={false} href="/articles/tax-composition" style={link}>
            財政の中身分析を見る
          </Link>

          {" ｜ "}
          <Link prefetch={false} href="/articles/doctors-analysis" style={link}>
            医師数ランキング分析を見る
          </Link>

          {" ｜ "}
          <Link prefetch={false} href="/articles/welfare-aging" style={link}>
            民生費と高齢化率の意外な関係を見る
          </Link>
          {" ｜ "}
          <Link prefetch={false} href="/articles/regional-block-disparity-report" style={link}>
            地方ブロック格差レポートを見る
          </Link>
        </p>
      </div>
      <div style={box}>
        <h2 style={{ fontSize: 20, fontWeight: 800, margin: "0 0 10px" }}>
          気になる自治体を、まるごと診断する
        </h2>
        <p style={{ lineHeight: 1.9, margin: 0 }}>
          この記事で扱った財政力指数に、人口の将来推計・産業・医療・住宅まで加えて、
          特定の自治体を17ページ前後にまとめた
          <Link prefetch={false} href="/reports" style={link}>
            自治体調査レポート
          </Link>
          を用意しています。無料サンプル5件を公開中です。
          自治体との商談や、進出先・移住先の検討の前にどうぞ。
        </p>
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
  color: "#2563eb",
  textDecoration: "underline",
};
