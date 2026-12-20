import { getMunicipalities } from "@/lib/municipalities";
import ArticleDataNote from "@/lib/ArticleDataNote";
import ArticleLayout from "@/components/ArticleLayout";
import RankingBarChart from "@/components/RankingBarChart";
import PersonalNote from "@/components/PersonalNote";
import Link from "next/link";
import CrossScatter from "@/components/CrossScatter";
import { analyzeCross } from "@/lib/crossAnalysis";


export const metadata = {
  alternates: { canonical: "/articles/household-analysis" },
  title: "単独世帯割合分析｜都心と被災地に共通点",
  description:
    "単独世帯割合ランキングの上位に共通するのは、東京都心の特別区と東日本大震災の被災地域。まったく異なる背景を分析します。",
};

export default function Page() {
  const ranking = getMunicipalities()
    .filter((c) => c.households != null && c.households > 0)
    .map((c) => ({
      ...c,
      ratio:
        ((c.singleHouseholds ?? 0) / (c.households ?? 1)) * 100,
      avgSize: c.population / (c.households ?? 1),
    }))
    .sort((a, b) => b.ratio - a.ratio);

  const top15 = ranking.slice(0, 15);

  const bySize = [...ranking].sort((a, b) => b.avgSize - a.avgSize);
  const top10Size = bySize.slice(0, 10);

  const average =
    ranking.reduce((s, c) => s + c.ratio, 0) / ranking.length;

  const tokyoInTop15 = top15.filter((c) =>
    c.name.startsWith("東京都")
  ).length;

  const fukushimaInTop15 = top15.filter((c) =>
    c.name.startsWith("福島県")
  ).length;

  // 掛け合わせ: 空き家率・昼夜間人口比率との関係(実集計)
  const crossVacant = analyzeCross("single", "vacant");
  const crossDaytime = analyzeCross("daytime", "single");
  const withVacant = ranking
    .filter((c) => c.population >= 10000 && c.totalHousingCount)
    .map((c) => ({
      ...c,
      vacantRate: ((c.vacantHouseCount ?? 0) / (c.totalHousingCount ?? 1)) * 100,
      agingRate: (c.elderlyPopulation / c.population) * 100,
    }));
  const medianOf = (vals: number[]) => {
    const s = [...vals].sort((a, b) => a - b);
    return s[Math.floor(s.length / 2)] ?? 0;
  };
  const medSingle = medianOf(withVacant.map((c) => c.ratio));
  const medVacant = medianOf(withVacant.map((c) => c.vacantRate));
  const quadrants = [
    {
      label: "単独世帯も空き家も多め",
      group: withVacant.filter((c) => c.ratio >= medSingle && c.vacantRate >= medVacant),
    },
    {
      label: "単独世帯は多め・空き家は少なめ",
      group: withVacant.filter((c) => c.ratio >= medSingle && c.vacantRate < medVacant),
    },
    {
      label: "単独世帯は少なめ・空き家は多め",
      group: withVacant.filter((c) => c.ratio < medSingle && c.vacantRate >= medVacant),
    },
    {
      label: "どちらも少なめ",
      group: withVacant.filter((c) => c.ratio < medSingle && c.vacantRate < medVacant),
    },
  ].map((q) => ({
    label: q.label,
    count: q.group.length,
    aging:
      q.group.reduce((s, c) => s + c.agingRate, 0) / Math.max(1, q.group.length),
    popMedian: medianOf(q.group.map((c) => c.population)),
  }));

  return (
    <ArticleLayout
      title="単独世帯割合分析：都心と被災地、正反対の理由で1人暮らしが多い自治体"
      summary="単独世帯割合が最も高いのは、人口847人の福島県大熊町(95.8%)。上位には東京都心の特別区も並びますが、その理由はまったく異なります。"
      heroLabel="全国平均単独世帯割合"
      heroValue={`${average.toFixed(1)}%`}
      path="/articles/household-analysis"
      rankingLink="/ranking/household"
      tags={["household"]}
      publishedAt="2026-04-17"
      top3={[
        {
          rank: 1,
          name: top15[0].name,
          value: `${top15[0].ratio.toFixed(1)}%`,
        },
        {
          rank: 2,
          name: top15[1].name,
          value: `${top15[1].ratio.toFixed(1)}%`,
        },
        {
          rank: 3,
          name: top15[2].name,
          value: `${top15[2].ratio.toFixed(1)}%`,
        },
      ]}
    >
      <ArticleDataNote slug="household-analysis" />
      <div style={box}>
        <h2>単独世帯割合TOP15</h2>

        <RankingBarChart
          items={top15.map((c) => ({
            name: c.name,
            value: c.ratio,
            displayValue: `${c.ratio.toFixed(1)}%`,
          }))}
        />

        <p
          style={{
            marginTop: 16,
            color: "#4b5563",
          }}
        >
          全国平均が{average.toFixed(1)}%であるのに対し、
          TOP15はいずれもその1.5倍以上の水準です。世帯数
          そのものが少ない自治体も多く含まれており、
          少数の単身入居でも割合が大きく変動しやすい
          点には注意が必要です。
        </p>
      </div>

      <div style={box}>
        <h2>1位は人口の96%が一人暮らし</h2>

        <p>
          単独世帯割合の全国1位は{top15[0].name}
          で、実に{top15[0].ratio.toFixed(1)}%に達します。
          これは東日本大震災による長期避難からの復興途上に
          ある自治体で、帰還した住民の多くが復興関連の
          単身赴任者・作業員であることが、極端に高い単独
          世帯割合の背景にあります。TOP15のうち
          {fukushimaInTop15}自治体を福島県の被災自治体が
          占めており、社会増減率ランキングの分析記事で
          取り上げた「転入超過1位」と同じ町がここでも
          1位になっている点は偶然ではありません。
        </p>
      </div>

      <div style={box}>
        <h2>都心の単独世帯は「震災」とは違う理由</h2>

        <p>
          TOP15のうち{tokyoInTop15}自治体を東京都特別区
          (新宿区・渋谷区・豊島区・中野区など)が占めています。
          これらの地域は、進学・就職を機に上京した若年単身者や、
          結婚しても子どもを持たない共働き世帯(DINKs)が
          集まりやすく、単身世帯・二人世帯が多いことが
          単独世帯割合を押し上げています。同じ「単独世帯割合が
          高い」という結果でも、被災地域と都心とでは、
          その中身がまったく異なります。
        </p>
      </div>

      <div style={box}>
        <h2>平均世帯人員が多い自治体は農村部に集中</h2>

        <p>
          逆に、1世帯あたりの平均人員が最も多いのは
          {top10Size[0].name}
          で、1世帯あたり{top10Size[0].avgSize.toFixed(2)}人です。
          TOP10には秋田県・山形県・長野県・群馬県といった
          東北・甲信越地方の農村部の自治体が並びます。
          三世代同居や、農業を営む大家族世帯が比較的多く
          残っていることが、平均世帯人員を押し上げている
          要因と考えられます。
        </p>

        <p>
          全国的には、単身世帯の増加と平均世帯人員の減少が
          長期的なトレンドとして進んでいますが、その進み方には
          大きな地域差があります。都市部では独立した若年層の
          流入によって、農村部では若年層の流出と高齢世帯の
          残留によって、それぞれ異なるメカニズムで世帯構成が
          変化しています。
        </p>
      </div>

      <div style={box}>
        <h2>単身世帯の増加は何を意味するのか</h2>

        <p>
          単独世帯割合の上昇は、日本社会全体で進んでいる
          長期的なトレンドです。未婚率の上昇、晩婚化、
          高齢者の一人暮らしの増加など、複数の要因が
          重なって単身世帯を増やしています。単身世帯が
          多い自治体では、一人分の生活に合わせた住宅供給
          (ワンルームマンションなど)や、単身高齢者向けの
          見守りサービス、孤立を防ぐ地域コミュニティづくりなど、
          従来の「標準世帯(夫婦と子ども)」を前提とした
          行政サービスとは異なる対応が求められます。
        </p>

        <p>
          逆に、平均世帯人員が多い自治体では、三世代同居に
          よる子育て・介護の助け合いが機能している一方、
          若年層が地元に残りにくい産業構造や、住宅事情が
          背景にある場合もあります。世帯構成の違いは、
          単純な良し悪しではなく、それぞれの地域が持つ
          社会構造の違いを反映していると言えるでしょう。
        </p>

        <PersonalNote>
          単独世帯の割合は、体感よりずっと高いと感じます。
          しかも都市部では「若年単身」と「高齢単身」が
          同時に増えているのですが、この2つは中身がまったく
          別物です。現場では、高齢単身の方の見守り・孤立対策が
          課題になる一方、若年単身の方は入れ替わりが激しく
          地域とのつながりを持ちにくいという、別の難しさが
          ありました。もう一つ意外だったのは、地方でも
          単独世帯が増えている点です。人口そのものは
          減っていても、二世帯・三世帯だった家が世帯分離する
          ことで単独世帯が増えるケースがあり、「人口が減れば
          世帯も減る」とは限らないと気づかされました。
        </PersonalNote>
      </div>

      <div style={box}>
        <h2>単独世帯と空き家で見える4つのタイプ</h2>
        <p>
          単独世帯割合を空き家率と掛け合わせると、関係は
          意外なほど弱いものでした（{crossVacant?.n.toLocaleString()}
          自治体、相関係数{crossVacant?.r.toFixed(2)}）。
          一人暮らしが多い街が、そのまま空き家の多い街とは
          限りません。一方、昼夜間人口比率との相関は
          {crossDaytime?.r.toFixed(2)}と、昼間に人が集まる街ほど
          単独世帯が多い傾向がはっきり出ました。
        </p>
        <CrossScatter xKey="single" yKey="vacant" showHighlights={false} />
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr>
                <th style={th}>タイプ（中央値で区分）</th>
                <th style={th}>自治体数</th>
                <th style={th}>平均高齢化率</th>
                <th style={th}>人口の中央値</th>
              </tr>
            </thead>
            <tbody>
              {quadrants.map((q) => (
                <tr key={q.label}>
                  <td style={td}>{q.label}</td>
                  <td style={td}>{q.count.toLocaleString()}</td>
                  <td style={td}>{q.aging.toFixed(1)}%</td>
                  <td style={td}>{Math.round(q.popMedian).toLocaleString()}人</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ marginTop: 16, color: "#4b5563" }}>
          「単独世帯は多め・空き家は少なめ」のグループは
          人口規模が大きく高齢化率も低めで、若い単身者が
          集まる都市型です。逆に「単独世帯は少なめ・空き家は
          多め」は高齢化が進んだ地域に多く、家族世帯が
          残る一方で、使われない家が増えている姿がうかがえます。
        </p>
        <p>
          <strong>推察：</strong>同じ単独世帯割合でも、都市型は
          「選んで一人暮らし」、地方型は「世帯分離と高齢化の
          結果」という違いがあり、必要な支援も前者は住まいの
          供給、後者は見守りや空き家の活用と、正反対に近いはずです。
        </p>
        <p>
          <strong>読者への次の一手：</strong>引っ越し先や実家の街を
          見るときは、単独世帯割合だけでなく空き家率と高齢化率を
          セットで確認してください。3つの組み合わせで、その街の
          世帯の姿がかなり具体的に見えてきます。
        </p>
      </div>

            <div style={box}>
        <h2>単独世帯割合96%の町と新宿区・渋谷区、平均世帯人員が多い農村部の対比</h2>
        <p>単独世帯割合の全国1位は人口の96%が一人暮らしという極端な水準で、東日本大震災からの復興途上にある自治体です。帰還した住民の多くが復興関連の単身赴任者・作業員であることが背景にあり、上位には福島県の被災自治体が複数入ります。社会増減率で転入超過1位だった町がここでも1位になっているのは偶然ではなく、同じ復興の人の動きが二つの統計に表れています。</p>
        <p>一方で新宿区・渋谷区・豊島区・中野区など東京都特別区の単独世帯は、進学・就職で上京した若年単身者や、子どもを持たない共働き世帯の集積によるものです。同じ「単独世帯割合が高い」でも、被災地域と都心では中身がまったく異なります。反対に平均世帯人員が多い自治体は秋田県・山形県・長野県・群馬県など東北・甲信越の農村部に集中し、三世代同居や農業を営む大家族世帯が残っていることが背景にあります。都市部では若年層の流入、農村部では若年層の流出と高齢世帯の残留という、異なる仕組みで世帯構成が変化しています。</p>
        <ol>
          <li>単独世帯割合が高い自治体では、被災地型か都心型か高齢化型かを立地と年齢構成で分ける</li>
          <li>世帯数そのものが少ない自治体では、割合の振れを割り引いて読む</li>
          <li>平均世帯人員とあわせて、家族構成の全体像を把握する</li>
          <li>空き家率と重ねて、世帯の変化が住まいにどう表れているかを見る</li>
        </ol>
        <p>世帯構成の原典は総務省統計局の国勢調査です。単独世帯割合は世帯数に対する割合であり、人口に対する割合ではない点に注意してください。</p>
        <p>出典の確認先：<a href="https://www.stat.go.jp/data/kokusei/index.html" target="_blank" rel="noopener noreferrer" style={link}>総務省統計局「国勢調査」</a></p>
      </div>

<div style={box}>
        <h2>単独世帯割合、数字の先にあるもの</h2>

        <p>
          単独世帯割合ランキングは、一見同じ「一人暮らしが
          多い自治体」を並べているように見えて、実際には
          震災復興・都市の単身化・農村の高齢化という、
          複数の異なる社会現象を映し出しています。
        </p>

        <p>
          <Link prefetch={false} href="/articles/household-aging-ushape" style={link}>
            単独世帯割合と高齢化率のU字関係を見る
          </Link>

          {" ｜ "}
          <Link prefetch={false} href="/ranking/household-size" style={link}>
            平均世帯人員ランキングを見る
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

const th: React.CSSProperties = {
  textAlign: "left",
  padding: "8px 6px",
  borderBottom: "2px solid #e5e7eb",
  color: "#374151",
};

const td: React.CSSProperties = {
  padding: "8px 6px",
  borderBottom: "1px solid #e5e7eb",
  color: "#4b5563",
};
