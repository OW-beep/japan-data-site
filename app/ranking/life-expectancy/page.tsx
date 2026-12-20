import type { Metadata } from "next";
import Link from "next/link";

import MetricBox from "../../../components/MetricBox";
import AdSense from "../../../components/AdSense";
import DataAsOf from "../../../components/DataAsOf";
import RankingEditorial from "../../../components/ranking/RankingEditorial";
import RankingCommentary from "../../../components/ranking/RankingCommentary";
import RankingTools from "../RankingTools";
import RankingInsightFAQ from "../../../components/ranking/RankingInsightFAQ";
import JsonLd from "../../../components/JsonLd";
import CompareCTA from "../../../components/CompareCTA";
import { dataSources } from "../../../lib/dataSources";
import { getCities } from "../../../lib/getCities";
import { withTop1 } from "@/lib/rankingMeta";
import {
  getLifeExpectancyNational,
  getLifeExpectancyPrefectures,
  getLifeExpectancyUnits,
  type LifeExpectancyUnit,
} from "../../../lib/lifeExpectancy";

const baseMetadata: Metadata = {
  alternates: { canonical: "/ranking/life-expectancy" },
  title: "全国市区町村 平均寿命ランキング(令和2年市区町村別生命表)",
  description:
    "厚生労働省「令和2年市区町村別生命表」をもとに、全国1,887市区町村(政令指定都市の区を含む)の平均寿命を男女別にランキング。男女とも1位は川崎市麻生区です。",
};

export function generateMetadata() {
  return withTop1("life-expectancy", baseMetadata);
}

export default function LifeExpectancyRankingPage() {
  const units = getLifeExpectancyUnits();
  const national = getLifeExpectancyNational();
  const siteCodes = new Set(getCities().map((c) => c.code));

  const byFemale = [...units].sort((a, b) => b.female - a.female);
  const byMale = [...units].sort((a, b) => b.male - a.male);
  const topFemale = byFemale.slice(0, 50);
  const topMale = byMale.slice(0, 50);

  const topF = byFemale[0];
  const topM = byMale[0];
  const lowF = byFemale[byFemale.length - 1];
  const lowM = byMale[byMale.length - 1];
  const medianF = byFemale[Math.floor(byFemale.length / 2)].female;
  const medianM = byMale[Math.floor(byMale.length / 2)].male;
  const kanagawaInTop20F = byFemale
    .slice(0, 20)
    .filter((u) => u.pref === "神奈川県").length;

  const prefsByFemale = [...getLifeExpectancyPrefectures()].sort(
    (a, b) => b.female - a.female
  );
  const topPrefF = prefsByFemale[0];
  const topPrefM = [...getLifeExpectancyPrefectures()].sort(
    (a, b) => b.male - a.male
  )[0];

  const faq = [
    {
      q: "平均寿命が最も長い市区町村はどこですか？",
      a: `女性・男性とも、神奈川県川崎市麻生区が全国1位です(女性${topF.female.toFixed(1)}歳、男性${topM.male.toFixed(1)}歳)。対象は厚生労働省の対象である全国${units.length.toLocaleString()}市区町村(政令指定都市の区を含む)です。`,
    },
    {
      q: "平均寿命とは何ですか？",
      a: "平均寿命は「0歳の平均余命」のことです。その地域の死亡状況が今後も続くと仮定したときに、0歳の子どもが平均して何歳まで生きるかを表します。市区町村別生命表は、令和元年〜3年の人口動態統計と令和2年国勢調査をもとに算出されています。",
    },
    {
      q: "なぜ政令指定都市の「区」が上位に多いのですか？",
      a: "市区町村別生命表では、政令指定都市の区も1つの単位として公表されているためです。川崎市麻生区や横浜市青葉区のように、住宅地として発展した区が上位の中心になっています。市全体の値も公表されており、各自治体のページで確認できます。",
    },
    {
      q: "都道府県別ではどこが最も長いですか？",
      a: `市区町村別生命表に載る都道府県の参考値では、女性は${topPrefF.pref}(${topPrefF.female.toFixed(1)}歳)、男性は${topPrefM.pref}(${topPrefM.male.toFixed(1)}歳)が最も長くなっています。なお、この参考値は都道府県別生命表の公表値とは算出方法が異なります。`,
    },
    {
      q: "データはいつのものですか？次はいつ更新されますか？",
      a: "令和2年(2020年)市区町村別生命表で、2023年5月に厚生労働省が公表しました。国勢調査に合わせて5年に1度作成される統計です。東日本大震災の避難指示区域等の9町村は、厚生労働省の対象外のため掲載していません。",
    },
  ];

  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
      <h1 style={{ fontSize: 32, marginBottom: 20 }}>
        🧓 全国市区町村 平均寿命ランキング
      </h1>

      <DataAsOf text="平均寿命:厚生労働省「令和2年市区町村別生命表」(2023年5月公表)" />

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          女性・男性の両方で全国1位なのは、神奈川県川崎市麻生区(女性
          {topF.female.toFixed(1)}歳、男性{topM.male.toFixed(1)}
          歳)です。女性の上位20市区町村のうち{kanagawaInTop20F}
          つを神奈川県が占め、横浜市青葉区・都筑区など、首都圏の住宅地として
          発展した区が並びます。一方で、長野県の高森町・宮田村のように、
          小さな町村が男女どちらかで上位に入る例もあります。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          広がり方は男女で異なります。女性は最も長い{topF.name}(
          {topF.female.toFixed(1)}歳)と最も短い{lowF.name}(
          {lowF.female.toFixed(1)}歳)の差が{(topF.female - lowF.female).toFixed(1)}
          年なのに対し、男性は{topM.name}({topM.male.toFixed(1)}歳)と
          {lowM.name}({lowM.male.toFixed(1)}歳)で
          {(topM.male - lowM.male).toFixed(1)}
          年の開きがあります。平均寿命は医療、生活習慣、産業構造など
          複数の要因が重なった結果の統計値で、この数字だけで理由を
          特定することはできません。
        </p>
        <p style={{ margin: 0 }}>
          なお、人口の少ない自治体では死亡数の偶然の変動が大きくなるため、
          厚生労働省はベイズ推定で値を安定させて算出しています。
          極端な順位は割り引いて読むのが安全です。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}平均寿命は、その年に生まれた人が平均して何歳まで生きるかを示す統計上の目安で、実際にその土地で長生きできるかどうかを約束する数字ではありません。川崎市麻生区が男女とも1位（女性89.2歳、男性84.0歳）で、女性の中央値は87.5歳、男性は81.4歳です。上位に神奈川県の住宅地の区が並ぶ背景には、所得水準や医療へのアクセス、生活習慣など複数の要因が重なっていると考えられますが、この統計だけで理由を特定することはできません。順位は「結果の表」であり、原因の説明は別の分析が必要です。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}男女で分布の形が違う点も読みどころです。女性は最も長い自治体と最も短い自治体の差が4.3年ほどであるのに対し、男性は10年を超える開きがあります。男性の下位に大阪市の区が並ぶことは、産業構造や生活環境、単身世帯の多さなどと関連して語られることが多いものの、個人の健康は本人の生活習慣や医療との関わりで大きく変わります。老後の住まい選びでは、平均寿命の順位よりも、かかりつけ医や病院への距離、介護サービスの受け皿、住み慣れた地域とのつながりといった具体的な条件を優先するのが現実的です。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}出典は厚生労働省「令和2年市区町村別生命表」で、対象は政令指定都市の区を含む1,887市区町村です。東日本大震災の避難指示区域などの9町村は対象外で、収録されていません。人口の少ない自治体では死亡数の偶然の変動が大きいため、厚生労働省はベイズ推定で値を安定させています。それでも小規模自治体の順位は割り引いて読むべきで、数十位の差に意味を持たせすぎないことが大切です。また、これは2020年時点の生命表であり、その後の医療や生活環境の変化は反映されていません。都道府県や全国の値は比較のための参考値で、公表値とは算出方法が異なります。</p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial-extra */}平均寿命の地域差は、個人の努力だけで説明できるものではありません。医療へのアクセス、産業構造、所得水準、食生活や喫煙率といった生活習慣の地域差が、長い年月をかけて積み重なった結果です。だからこそ、順位の低い地域に住むこと自体が健康を損なうわけではありませんし、順位の高い地域に住めば長生きが約束されるわけでもありません。健康づくりの観点では、健診の受診やかかりつけ医との関係、日常の運動習慣といった個人の行動がより直接的に効きます。この統計は、地域の健康課題を考えるための材料として使ってください。</p>
      </RankingEditorial>

      <MetricBox
        title="指標定義"
        unit="歳"
        definition="平均寿命は「0歳の平均余命」です。その地域の年齢別死亡率が今後も続くと仮定したときに、0歳の子どもが平均して何歳まで生きるかを表します。市区町村別生命表は、国勢調査による日本人人口と、人口動態統計による死亡数・出生数(令和元年〜3年)をもとに、5年に1度作成されます。"
        example={{ name: topF.name, value: `女性 ${topF.female.toFixed(1)}歳` }}
        source={dataSources["life-expectancy"]}
      />

      <section style={summary}>
        <h2 style={{ marginTop: 0, fontSize: 22 }}>
          ランキングから見える傾向
        </h2>
        <p style={{ lineHeight: 1.9 }}>
          対象は全国{units.length.toLocaleString()}
          市区町村(政令指定都市の区を含む)で、女性の中央値は
          {medianF.toFixed(1)}歳、男性の中央値は{medianM.toFixed(1)}
          歳です。参考値の全国値は女性{national.female.toFixed(1)}歳、
          男性{national.male.toFixed(1)}歳で、男女差は
          {(national.female - national.male).toFixed(1)}年あります。
        </p>
        <p style={{ lineHeight: 1.9, marginBottom: 0 }}>
          医療体制の手がかりは
          <Link prefetch={false} href="/ranking/doctors" style={link}>
            医師数ランキング
          </Link>
          、高齢化の進み具合は
          <Link prefetch={false} href="/ranking/aging" style={link}>
            高齢化率ランキング
          </Link>
          で確認できます。高齢化率と医師数を掛け合わせた
          <Link
            prefetch={false}
            href="/articles/aging-doctors-mismatch-analysis"
            style={link}
          >
            医療ミスマッチの分析記事
          </Link>
          もあわせてご覧ください。
        </p>
      </section>

      <AdSense />

      <RankingInsightFAQ
        metricName="平均寿命(女性)"
        unitLabel="市区町村"
        totalCount={units.length}
        items={topFemale.slice(0, 10).map((u) => ({
          name: u.name,
          displayValue: `女性${u.female.toFixed(1)}歳 / 男性${u.male.toFixed(1)}歳`,
        }))}
        topNote="女性の平均寿命が全国で最も長いことを示します。"
      />

      <h2 style={{ fontSize: 22, margin: "32px 0 12px" }}>
        平均寿命が長い市区町村 上位50(女性)
      </h2>
      <LifeTable rows={topFemale} siteCodes={siteCodes} mainSex="female" />

      <h2 style={{ fontSize: 22, margin: "32px 0 12px" }}>
        平均寿命が長い市区町村 上位50(男性)
      </h2>
      <LifeTable rows={topMale} siteCodes={siteCodes} mainSex="male" />

      <h2 style={{ fontSize: 22, margin: "32px 0 12px" }}>
        都道府県別の平均寿命(参考値)
      </h2>
      <p style={{ lineHeight: 1.9, fontSize: 14, color: "#4b5563" }}>
        市区町村別生命表に市区町村との比較用として載っている参考値です。
        都道府県別生命表の公表値とは算出方法が異なるため、値がわずかに
        違う場合があります。
      </p>
      <div style={{ overflowX: "auto" }}>
        <table style={table}>
          <thead>
            <tr>
              <th style={th}>順位(女性)</th>
              <th style={{ ...th, textAlign: "left" }}>都道府県</th>
              <th style={thNum}>女性</th>
              <th style={thNum}>男性</th>
            </tr>
          </thead>
          <tbody>
            {prefsByFemale.map((p, i) => (
              <tr key={p.pref}>
                <td style={td}>{i + 1}</td>
                <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>
                  {p.pref}
                </td>
                <td style={tdNum}>{p.female.toFixed(1)}歳</td>
                <td style={tdNum}>{p.male.toFixed(1)}歳</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section style={{ marginTop: 32 }}>
        <h2 style={{ fontSize: 22 }}>Q&amp;A:平均寿命についてよくある質問</h2>
        {faq.map((item) => (
          <p key={item.q} style={{ lineHeight: 1.9 }}>
            <strong>Q. {item.q}</strong>
            <br />
            A. {item.a}
          </p>
        ))}
      </section>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((item) => ({
            "@type": "Question",
            name: item.q,
            acceptedAnswer: { "@type": "Answer", text: item.a },
          })),
        }}
      />

      <CompareCTA />

      <RankingTools slug="life-expectancy" />
      <RankingCommentary slug="life-expectancy" />
      <RankingTools slug="life-expectancy-male" />
      <RankingCommentary slug="life-expectancy-male" />
    </main>
  );
}

function LifeTable({
  rows,
  siteCodes,
  mainSex,
}: {
  rows: LifeExpectancyUnit[];
  siteCodes: Set<string>;
  mainSex: "male" | "female";
}) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={table}>
        <thead>
          <tr>
            <th style={th}>順位</th>
            <th style={{ ...th, textAlign: "left" }}>市区町村</th>
            <th style={thNum}>女性</th>
            <th style={thNum}>男性</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((u, i) => (
            <tr key={u.code}>
              <td style={td}>{i + 1}</td>
              <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>
                {siteCodes.has(u.code) ? (
                  <Link prefetch={false} href={`/city/${u.code}`} style={link}>
                    {u.name}
                  </Link>
                ) : (
                  u.name
                )}
              </td>
              <td style={mainSex === "female" ? tdNumStrong : tdNum}>
                {u.female.toFixed(1)}歳
              </td>
              <td style={mainSex === "male" ? tdNumStrong : tdNum}>
                {u.male.toFixed(1)}歳
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const summary: React.CSSProperties = {
  background: "#f8fafc",
  border: "1px solid #e2e8f0",
  borderRadius: 12,
  padding: 20,
  marginTop: 24,
};

const table: React.CSSProperties = {
  width: "100%",
  borderCollapse: "collapse",
  marginTop: 8,
};

const th: React.CSSProperties = {
  textAlign: "left",
  padding: "8px 10px",
  borderBottom: "2px solid #e5e7eb",
  fontSize: 13,
  color: "#6b7280",
};

const thNum: React.CSSProperties = { ...th, textAlign: "right" };

const td: React.CSSProperties = {
  padding: "8px 10px",
  borderBottom: "1px solid #f1f5f9",
  fontSize: 14,
};

const tdNum: React.CSSProperties = { ...td, textAlign: "right" };
const tdNumStrong: React.CSSProperties = {
  ...td,
  textAlign: "right",
  fontWeight: 700,
};

const link: React.CSSProperties = { color: "#2563eb" };
