import Link from "next/link";
import ArticleDataNote from "@/lib/ArticleDataNote";
import { getMunicipalities2025 } from "@/lib/city2025";
import ArticleLayout from "@/components/ArticleLayout";
import RankingBarChart from "@/components/RankingBarChart";
import BookRecommendation from "@/components/BookRecommendation";
import { BOOKS } from "@/lib/amazonBooks";

export const metadata = {
  alternates: { canonical: "/articles/natural-change" },
  title: "自然増減率ランキング分析｜自然増はわずか16自治体",
  description:
    "出生数から死亡数を引いた自然増減率を、2024年の出生・死亡数と令和7年国勢調査人口で全国1,741自治体について分析。自然増加はわずか16自治体(0.9%)だけという実態と、社会増減率(転入出)との違いを解説します。自然増減率ランキングと同じ集計です。",
};

export default function Page() {
  const base = getMunicipalities2025()
    .filter(
      (c) => c.births != null && c.deaths != null && c.population > 0
    )
    .map((c) => ({
      ...c,
      naturalRate:
        (((c.births ?? 0) - (c.deaths ?? 0)) / c.population) * 1000,
      netMigrationRate:
        c.inMigrants != null && c.outMigrants != null
          ? ((c.inMigrants - c.outMigrants) / c.population) * 100
          : null,
    }));

  const top15 = [...base]
    .sort((a, b) => b.naturalRate - a.naturalRate)
    .slice(0, 15);

  const bottom15 = [...base]
    .sort((a, b) => a.naturalRate - b.naturalRate)
    .slice(0, 15);

  const positiveCount = base.filter((c) => c.naturalRate > 0).length;
  const positiveShare = (positiveCount / base.length) * 100;

  const average =
    base.reduce((s, c) => s + c.naturalRate, 0) / base.length;

  const naturalUpMigrationDown = base
    .filter(
      (c) =>
        c.naturalRate > 0 &&
        c.netMigrationRate != null &&
        c.netMigrationRate < 0
    )
    .sort((a, b) => b.naturalRate - a.naturalRate);

  const okinawaCount = top15.filter((c) =>
    c.name.startsWith("沖縄県")
  ).length;

  return (
    <ArticleLayout
      title="自然増減率ランキング分析：全国1,741自治体中、自然増加はわずか16自治体だけ"
      summary={`出生数から死亡数を引いた自然増減率を計算すると、全国${base.length.toLocaleString()}自治体のうち、プラス(自然増加)なのはわずか${positiveCount}自治体(${positiveShare.toFixed(
        1
      )}%)でした。1位は${top15[0].name}で人口千人あたり${top15[0].naturalRate.toFixed(
        1
      )}人の増加ですが、これは出生2人・死亡0人という小さな離島の実数によるもので、日本の人口減少が「社会移動」だけでなく「自然減」によって、ほぼ全国的に進行している実態が浮き彫りになりました。`}
      heroLabel="自然増減率 全国1位"
      heroValue={`${top15[0].name} ${top15[0].naturalRate.toFixed(1)}‰`}
      dataNote="出生数・死亡数は2024年(人口動態調査)、人口は令和7年国勢調査(確定値)。対象は全国1,741自治体で、自然増減率ランキングと同じ集計です。転入・転出による社会増減は含みません。"
      path="/articles/natural-change"
      rankingLink="/ranking/natural-change"
      tags={["population", "child"]}
      publishedAt="2026-08-03"
      top3={[
        { rank: 1, name: top15[0].name, value: `${top15[0].naturalRate.toFixed(1)}‰` },
        { rank: 2, name: top15[1].name, value: `${top15[1].naturalRate.toFixed(1)}‰` },
        { rank: 3, name: top15[2].name, value: `${top15[2].naturalRate.toFixed(1)}‰` },
      ]}
    >
      <ArticleDataNote slug="natural-change" />
      <div style={box}>
        <p style={lead}>
          社会増減率ランキング分析の記事では、転入者数と転出者数
          の差である「社会増減」を扱いました。しかし人口の
          増減には、もう1つ別の要因があります。それが、出生数
          から死亡数を引いた「自然増減」です。2024年の出生数・死亡数と令和7年国勢調査の人口で、全国
          {base.length.toLocaleString()}
          自治体の自然増減率を計算したところ、プラスだったのは
          わずか{positiveCount}自治体、全体の
          {positiveShare.toFixed(1)}
          %にとどまりました。少子高齢化ギャップ分析など、
          これまでの記事でも触れてきた日本の人口構造の
          変化が、出生・死亡という最も基本的な統計からも
          明確に裏付けられた結果です。
        </p>
      </div>

      <div style={box}>
        <h2>自然増減率TOP15</h2>

        <RankingBarChart
          items={top15.map((c) => ({
            name: c.name,
            value: c.naturalRate,
            displayValue: `${c.naturalRate.toFixed(1)}‰`,
          }))}
          barColor="#1d4ed8"
        />

        <p style={{ marginTop: 16, color: "#4b5563" }}>
          1位の東京都御蔵島村は出生2人・死亡0人、2位の
          沖縄県座間味村は出生6人・死亡2人と、いずれも
          小さな離島ならではの実数で、率としては大きく
          見えます。一方3位の東京都中央区は出生1,874人・
          死亡1,075人と、大きな自治体でも自然増を維持して
          います。TOP15のうち{okinawaCount}
          自治体を沖縄県が占め、出生率ランキング分析の記事
          で見た沖縄県の高い出生率が、自然増減率という
          指標でもはっきりと裏付けられました。自然増の
          {positiveCount}自治体は、沖縄県の自治体、東京都心の
          中央区・港区・千代田区、子育て世代が集まる郊外の
          栗東市・長久手市・日進市・粕屋町・野々市市、そして
          小さな離島という、性格の異なるタイプに分かれます。
          なお、半導体工場の進出で人口が急増している
          熊本県菊陽町は、転入による社会増が続く一方で、
          2024年は出生322人・死亡366人と自然減でした。
          人口が増えていることと、自然増であることは
          別の話だという好例です。
        </p>
      </div>

      <div style={box}>
        <h2>自然増加でも安心はできない理由</h2>

        <p>
          自然増減率がプラスの{positiveCount}
          自治体のうち{naturalUpMigrationDown.length}自治体は、実は2025年の社会増減(転入出)がマイナスでした。つまり、生まれる子どもの
          数は死亡数を上回っているものの、それ以上に多くの
          人が転出してしまい、結果として総人口は減少して
          いる自治体です。
          {naturalUpMigrationDown.length > 0 && (
            <>
              今回のデータでは
              {naturalUpMigrationDown
                .slice(0, 3)
                .map((c) => c.name)
                .join("・")}
              などが該当します。
            </>
          )}
          自然増減と社会増減は、それぞれ独立して動く別の
          要因であり、両方を確認しなければ、その自治体の
          人口が実際にどちらの方向に向かっているかを正しく
          判断できません。
        </p>
      </div>

      <div style={box}>
        <h2>自然減少が大きい自治体：福島県の町村と高齢化した山村</h2>

        <RankingBarChart
          items={bottom15.map((c) => ({
            name: c.name,
            value: c.naturalRate,
            displayValue: `${c.naturalRate.toFixed(1)}‰`,
          }))}
          barColor="#dc2626"
        />

        <p style={{ marginTop: 16, color: "#4b5563" }}>
          最下位は福島県双葉町で、人口千人あたり
          {Math.abs(bottom15[0].naturalRate).toFixed(1)}
          人の自然減少という突出した数値です。ただし実数は
          出生11人・死亡103人で、分母の令和7年国勢調査人口が
          211人と極端に小さいために率が大きく振れています。
          率だけで他の自治体と比べず、実数とあわせて読む
          必要があります。双葉町に続く浪江町・飯舘村・葛尾村・
          大熊町・富岡町を含め、東日本大震災の帰還困難区域を
          抱えた福島県の6町村が下位15に入りました。実際に
          帰還して暮らしているのが高齢者中心であるため、
          出生が少なく死亡が相対的に多いという、特殊な事情が
          反映されています。
        </p>

        <p>
          福島の特殊事情を除くと、群馬県南牧村、秋田県
          上小阿仁村、石川県珠洲市、奈良県野迫川村・御杖村、
          東京都檜原村・奥多摩町、長野県天龍村、徳島県上勝町と
          いった、少子高齢化ギャップ分析の記事で紹介した
          高齢化率の高い山村や、地震の影響を受けた自治体が
          並びます。子どもの出生数が
          極めて少ない一方、高齢者の死亡数が相対的に多い
          という、これらの村の年齢構成をそのまま反映した
          結果だと言えます。
        </p>
      </div>

      <div style={box}>
        <h2>「消滅可能性」の議論との関係</h2>

        <p>
          近年、若年女性人口の減少をもとにした「消滅可能性
          自治体」という議論が注目を集めていますが、自然
          増減率はその議論の根っこにある、最も基本的な
          データだと言えます。子育て世代への支援や移住
          促進策によって社会増減をプラスに転じさせることは
          可能ですが、出生数そのものが死亡数を上回る自治体
          を増やすことは、はるかに長い時間軸での取り組みが
          必要です。全国のわずか0.9%の自治体でしか自然増加が
          起きていないという今回の結果は、日本の人口減少が
          一時的な現象ではなく、構造的かつ全国的な課題である
          ことを改めて示しています。
        </p>
      </div>

      <div style={box}>
        <h2>「自然減」と「社会減」、日本の人口減少はどちらが主因か</h2>

        <p>
          今回の分析で最も重要なのは、全国のわずか0.9%の
          自治体でしか自然増加が起きていないという事実
          です。社会増減率ランキング分析の記事で見た
          「転入超過」は、あくまである自治体が他の自治体
          から人口を奪っているに過ぎず、日本全体で見れば
          ゼロサムです。一方、自然増減は日本全体の人口が
          実際に増えているか減っているかを直接反映する
          指標であり、その大部分の地域がマイナスという
          ことは、たとえ転入超過によって人口を維持できて
          いる自治体であっても、出生数の少なさという
          長期的な課題からは逃れられないことを意味します。
          自治体の人口政策を評価する際は、社会増減と自然増減
          の両方を切り分けて見る視点が欠かせません。
        </p>

        <p>
          <Link prefetch={false} href="/ranking/natural-change" style={link}>
            自然増減率ランキングを見る
          </Link>
          {" ｜ "}
          <Link prefetch={false} href="/articles/decline" style={link}>
            社会増減率ランキング分析を見る
          </Link>
          {" ｜ "}
          <Link prefetch={false} href="/articles/birth-rate" style={link}>
            出生率ランキング分析を見る
          </Link>
        </p>
      </div>

      <div style={box}>
        <h2>自然増減率の数字を鵜呑みにしないために</h2>

        <p>
          出生数・死亡数は2024年の人口動態調査、人口は
          令和7年国勢調査です。出生・死亡の届出地と実際に
          居住している人口(国勢調査ベース)とは、特に
          福島県の避難指示区域などで大きな乖離が生じる場合が
          あります。双葉町のように分母の人口が極端に小さい
          自治体では、率が突出するため実数の併記が欠かせません。また、自然増減率は年による
          変動が大きい指標であるため、単年のデータだけで
          その自治体の将来を断定的に判断することは避け、
          複数年の推移とあわせて確認することをおすすめ
          します。特に人口規模が小さな自治体では、出生・
          死亡がそれぞれ数人単位で変動するだけで、率としては
          大きく振れる点にも留意してください。
        </p>
      </div>

      <BookRecommendation books={[BOOKS.chiikiJinkouGensyou]} />

      

      <div style={box}>
        <h2>自然増は16自治体だけ——それでも人口が減る街がある理由</h2>
        <p>2024年の出生・死亡数と令和7年国勢調査人口で見ると、自然増加（出生が死亡を上回る）は全国1,741自治体中16自治体だけでした。しかも自然増の自治体の中には、社会増減（転入・転出）がマイナスで、総人口は減っている自治体があります。生まれる子どもの数が死亡数を上回っても、それ以上に転出が多ければ人口は減ります。自然減と社会減は別の動きであり、どちらが主因かは自治体ごとに違います。</p>
        <p>出生数・死亡数の原典は人口動態統計、人口は国勢調査で、どちらも<a href="https://www.e-stat.go.jp/" target="_blank" rel="noopener noreferrer" style={link}>e-Stat</a>で確認できます。自然増減率は単年の出生・死亡を人口で割った値のため、小さな自治体では数人の差で符号が変わります。「消滅可能性」の議論で使われる指標とも定義が違うため、混同しないことが大事です。</p>
        <p>読み方の手順は、①自然増減で年齢構成の結果を見る、②社会増減で人の出入りを重ねる、③合計の人口増減で方向を確認する、④将来推計で傾向が続くかを見る、の順です。自然減が大きいことは高齢化の進んだ地域の姿であり、自治体の評価ではなく、医療・介護の需要を考える材料です。</p>
      </div>
<div style={box}>
        <h2>自然増減率、数字の先にあるもの</h2>

        <p>
          自然増減率がプラスの自治体は、全国
          {base.length.toLocaleString()}
          のうちわずか{positiveCount}
          にとどまり、日本の人口減少が一部地域の問題ではなく、
          ほぼ全国的な自然減によって進行している実態が
          明らかになりました。社会増減率(転入出)だけを見て
          「人口が増えている」と判断するのは早計で、その
          裏にある自然増減率を見て初めて、本当に若い世代が
          定着している街なのかが分かります。平均
          {average.toFixed(1)}
          ‰という全国平均の数字は、日本が直面する少子高齢化
          の厳しさを、シンプルながら雄弁に物語っています。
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
