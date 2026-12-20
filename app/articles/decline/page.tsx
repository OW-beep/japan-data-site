import { getMunicipalities } from "@/lib/municipalities";
import ArticleDataNote from "@/lib/ArticleDataNote";
import ArticleLayout from "@/components/ArticleLayout";
import RankingBarChart from "@/components/RankingBarChart";
import PersonalNote from "@/components/PersonalNote";
import BookRecommendation from "@/components/BookRecommendation";
import { BOOKS } from "@/lib/amazonBooks";
import Link from "next/link";

export const metadata = {
  alternates: { canonical: "/articles/decline" },
  title: "社会増減率分析：転入超過1位はなぜ人口847人の町なのか",
  description:
    "転入・転出データから見る社会増減率ランキング。震災復興地域と都心再開発、正反対の背景を持つ自治体を分析します。",
};

export default function Page() {
  const ranking = getMunicipalities()
    .filter(
      (c) =>
        c.inMigrants != null &&
        c.outMigrants != null &&
        c.population > 0
    )
    .map((c) => ({
      ...c,
      rate:
        (((c.inMigrants ?? 0) - (c.outMigrants ?? 0)) /
          c.population) *
        100,
    }))
    .sort((a, b) => b.rate - a.rate);

  const top10 = ranking.slice(0, 10);
  const bottom10 = ranking.slice(-10).reverse();

  return (
    <ArticleLayout
      title="社会増減率分析：転入超過1位はなぜ人口847人の町なのか"
      summary="転入者数から転出者数を引いた社会増減率で全国1位になったのは、人口847人の福島県大熊町でした。転入超過・転出超過、それぞれの上位に共通する背景を分析します。"
      heroLabel="転入超過1位"
      heroValue={`${top10[0].name} ${top10[0].rate.toFixed(1)}%`}
      path="/articles/decline"
      rankingLink="/ranking/decline"
      tags={["migration"]}
      publishedAt="2026-04-24"
      top3={[
        {
          rank: 1,
          name: top10[0].name,
          value: `${top10[0].rate.toFixed(2)}%`,
        },
        {
          rank: 2,
          name: top10[1].name,
          value: `${top10[1].rate.toFixed(2)}%`,
        },
        {
          rank: 3,
          name: top10[2].name,
          value: `${top10[2].rate.toFixed(2)}%`,
        },
      ]}
    >
      <ArticleDataNote slug="decline" />
      <div style={box}>
        <h2>転入超過TOP10</h2>

        <RankingBarChart
          items={top10.map((c) => ({
            name: c.name,
            value: c.rate,
            displayValue: `${c.rate.toFixed(2)}%`,
          }))}
        />
      </div>

      <div style={box}>
        <h2>この指標について</h2>

        <p>
          社会増減率は、総務省「住民基本台帳人口移動報告」の
          転入者数・転出者数をもとに、(転入者数−転出者数)÷人口
          で算出しています。出生・死亡による自然増減は含まれて
          いないため、実際の総人口の増減率とは異なります。
          小規模な自治体ほど、少数の転入・転出でも比率が
          大きく振れる点にも注意が必要です。
        </p>

        <p>
          実際、今回のランキング上位・下位の多くは、人口
          数百人〜数千人規模の小さな自治体で占められています。
          人口が少ないほど、わずか数十人の転入・転出でも
          パーセンテージが跳ね上がるため、大都市と同じ基準で
          単純比較すると実態を見誤ることがあります。ランキングを
          見る際は、率だけでなく、その自治体の人口規模も
          あわせて確認することをおすすめします。
        </p>
      </div>

      <div style={box}>
        <h2>1位は震災復興が進む町</h2>

        <p>
          1位の{top10[0].name}(社会増減率
          {top10[0].rate.toFixed(2)}%)は、東京電力福島第一原発
          事故により長期間避難指示が出されていた自治体です。
          除染やインフラ復旧が進み、帰還困難区域の一部が
          解除されたことで、復興関連の作業員や帰還を決めた
          住民の転入が続いています。ただし人口はもともと
          847人と少なく、少数の転入でも比率が大きく跳ね上がる
          点には注意が必要です。
        </p>

        <p>
          一方で、同じ原発事故の影響を受けた福島県内の
          自治体でも、状況は大きく異なります。浪江町は
          社会増減率がマイナス15.96%と、全国で最も転出超過が
          大きい自治体になっており、飯舘村・葛尾村も大幅な
          転出超過です。避難指示の解除時期や、帰還を選ぶ
          住民の割合の違いが、同じ被災地域の中でも明暗を
          分けています。
        </p>
      </div>

      <div style={box}>
        <h2>転出超過TOP10</h2>

        <RankingBarChart
          items={bottom10.map((c) => ({
            name: c.name,
            value: Math.abs(c.rate),
            displayValue: `${c.rate.toFixed(2)}%`,
          }))}
        />
      </div>

      <div style={box}>
        <h2>都心の再開発と転入超過</h2>

        <p>
          転入超過の上位には、東京都中央区のような都心の
          自治体も入っています。中央区は大規模なタワー
          マンション開発が続いており、住宅供給の増加が
          転入超過に直結しています。震災復興地域とは
          まったく異なる理由で、同じ「転入超過」という
          結果になっている点が興味深いところです。
        </p>

        <p>
          人口ランキングや子ども人口割合ランキングと重ねて
          見ると、その自治体の人口動態がどのような要因に
          支えられているのかが、より具体的に見えてきます。
        </p>
      </div>

      <div style={box}>
        <h2>社会増減率と自治体の将来予測</h2>

        <p>
          社会増減率がプラスの自治体がすべて「今後も人口が
          増える」とは限りません。転入超過が一時的な要因
          (震災復興工事、大規模マンションの入居ラッシュなど)に
          よるものであれば、工事や販売が一段落した時点で
          転入超過は収まる可能性があります。逆に、継続的な
          雇用創出や住宅供給が伴っている自治体では、
          転入超過が長期的なトレンドとして定着しやすいと
          考えられます。単年の数字だけでなく、何年も続けて
          転入超過が見られるかどうかも、あわせて確認したい
          ポイントです。
        </p>

        <p>
          一方、転出超過が続く自治体では、若年層の流出に
          歯止めをかけるため、移住支援策や企業誘致、
          テレワーク環境の整備など、さまざまな取り組みが
          進められています。本サイトの財政力指数ランキングと
          あわせて見ることで、こうした施策を実行するための
          財政的な余力がどの程度あるかも確認できます。
        </p>

        <PersonalNote>
          人口減少地域を実際に見ると、統計だけでは分からない
          ことがかなりあります。人口が減っている地域では、
          単に「人がいなくなる」というより、それによって
          地域の機能そのものが少しずつ変化していく印象が
          あります。商店がなくなったり、公共交通の本数が
          減ったり、学校の統廃合が進んだりすることで、さらに
          生活の利便性が下がり、それが若い世代の転出につながる
          という循環が起きています。社会増減率のプラス・
          マイナスという数字の裏には、こうした地域の変化の
          積み重ねがあります。
        </PersonalNote>
      </div>

      <BookRecommendation books={[BOOKS.chihouShoumetsu]} />

            <div style={box}>
        <h2>人口847人の町が1位で、浪江町がマイナス15.96%——同じ被災地でも明暗が分かれる理由</h2>
        <p>社会増減率1位の町は人口847人と少なく、復興関連の作業員や帰還住民の転入が数十人規模でも比率が大きく跳ね上がります。ところが同じ福島県内でも浪江町はマイナス15.96%と全国で最も転出超過が大きく、飯舘村・葛尾村も大幅な転出超過です。避難指示の解除時期、帰還を選ぶ住民の割合、復興事業の進み具合が自治体ごとに違うため、「被災地だから転入が増える」という一括りの理解は成り立ちません。</p>
        <p>もう一つの反例が東京都中央区です。大規模タワーマンションの入居が続く都心では、住宅供給の増加がそのまま転入超過になります。震災復興と都心再開発という正反対の背景が、同じ「転入超過」という結果を生んでいる点が、この指標を読むときの核心です。率の大きさだけでなく、その自治体の人口規模と、転入の理由が一時的か継続的かを必ずセットで確認してください。</p>
        <p>社会増減率と自然増減を合わせた総人口の変化も、必ず確認してください。転入超過でも出生より死亡が多ければ総人口は減りますし、転出超過でも出生が多ければ人口が保たれる場合があります。復興地域では帰還住民の高齢化により自然減が大きく、転入超過が続いても総人口の回復は緩やかです。都心の再開発地域では若い世帯の転入により出生も増えやすく、社会増減と自然増減が同じ方向に働きます。単年の社会増減率の順位は話題性がありますが、自治体の将来予測に使うなら、複数年の社会増減と年齢構成、自然増減の三つを組み合わせる必要があります。子ども人口割合や高齢化率の記事と重ねて読むことで、その自治体の人口動態の支え方が見えてきます。</p>
        <ol>
          <li>社会増減率の順位を見たら、まず人口規模を確認し、小規模自治体の率は割り引いて読む</li>
          <li>転入超過の理由が復興工事やマンション竣工のような一時要因か、雇用や住宅供給の継続要因かを調べる</li>
          <li>自然増減を含めた総人口の増減と一致するかを確認する</li>
          <li>複数年続けて超過しているかで、定着した傾向かどうかを判定する</li>
        </ol>
        <p>社会増減の原典は総務省統計局の住民基本台帳人口移動報告で、出生・死亡による自然増減は含まれません。総人口の変化と混同しないことが大切です。</p>
        <p>出典の確認先：<a href="https://www.stat.go.jp/data/idou/index.html" target="_blank" rel="noopener noreferrer" style={link}>総務省統計局「住民基本台帳人口移動報告」</a></p>
      </div>

<div style={box}>
        <h2>社会増減率を暮らしの判断に使うなら</h2>

        <p>
          社会増減率ランキングの上位・下位には、震災復興、
          都心再開発、農村部の過疎化という、性質の異なる
          複数の要因が混在していました。同じ「転入超過」
          「転出超過」という結果でも、その背景を理解することで、
          単なる順位以上の情報を読み取ることができます。
          今後、同じ自治体の順位がどう変化していくかを
          追いかけることも、地域の変化を理解する手がかりに
          なります。
        </p>


        <p>
          <Link prefetch={false} href="/articles/migration-child" style={link}>
            転入超過と子ども人口割合の関係を見る
          </Link>
          {" ｜ "}
          <Link prefetch={false} href="/articles/natural-change" style={link}>
            自然増減率ランキング分析を見る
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
