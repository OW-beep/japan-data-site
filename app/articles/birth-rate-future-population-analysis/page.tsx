import Link from "next/link";
import ArticlePrimarySource from "@/components/ArticlePrimarySource";
import ArticleDataNote from "@/lib/ArticleDataNote";

import ArticleLayout from "@/components/ArticleLayout";
import JsonLd from "@/components/JsonLd";
import CompareCTA from "@/components/CompareCTA";

const PATH = "/articles/birth-rate-future-population-analysis";

// 合計特殊出生率(厚生労働省「人口動態保健所・市区町村別統計」2018〜2022年の5年計、
// 当サイト収録値)と、2050年人口維持率(国立社会保障・人口問題研究所
// 「日本の地域別将来推計人口(令和5年推計)」の2050年推計人口÷2020年人口×100)を、
// 区(政令市の区・東京23区)を除き両方のデータがある1,655自治体で掛け合わせた集計
// (2026-12-11に実データから再計算。試算値と一致を確認)。
// 順位相関(Spearman):出生率×維持率 0.20、転入超過率×維持率 0.63、
// 出生率×転入超過率 -0.01、2020年の高齢化率×維持率 -0.90。
const BANDS = [
  { band: "出生率が低めの25%", n: 413, br: 1.22, maint: 60.1, net: -0.33, elderly: 35.8 },
  { band: "25〜50%", n: 414, br: 1.35, maint: 60.6, net: -0.46, elderly: 35.5 },
  { band: "50〜75%", n: 414, br: 1.46, maint: 65.3, net: -0.35, elderly: 34.3 },
  { band: "出生率が高めの25%", n: 414, br: 1.64, maint: 69.5, net: -0.40, elderly: 33.8 },
];

const HIGH_BIRTH_BUT_SHRINKING = [
  { name: "徳之島町", pref: "鹿児島県", code: "46530", br: 2.25, maint: 60.8, net: -1.45 },
  { name: "長島町", pref: "鹿児島県", code: "46404", br: 2.11, maint: 60.8, net: -1.09 },
  { name: "平戸市", pref: "長崎県", code: "42207", br: 1.92, maint: 49.3, net: -0.72 },
  { name: "五島市", pref: "長崎県", code: "42211", br: 1.88, maint: 51.3, net: -0.58 },
  { name: "対馬市", pref: "長崎県", code: "42209", br: 1.87, maint: 46.8, net: -1.19 },
  { name: "山都町", pref: "熊本県", code: "43447", br: 1.81, maint: 40.5, net: -0.81 },
];

const LOW_BIRTH_BUT_HOLDING = [
  { name: "武蔵野市", pref: "東京都", code: "13203", br: 1.09, maint: 105.8, net: 0.04 },
  { name: "三鷹市", pref: "東京都", code: "13204", br: 1.09, maint: 103.6, net: 0.39 },
  { name: "調布市", pref: "東京都", code: "13208", br: 1.13, maint: 104.4, net: 0.35 },
  { name: "福岡市", pref: "福岡県", code: "40130", br: 1.19, maint: 100.6, net: 0.66 },
  { name: "川崎市", pref: "神奈川県", code: "14130", br: 1.25, maint: 104.4, net: 0.30 },
  { name: "柏市", pref: "千葉県", code: "12217", br: 1.3, maint: 102.1, net: 0.65 },
];

const BOTH_HIGH = [
  { name: "流山市", pref: "千葉県", code: "12220", br: 1.59, maint: 120.9, net: 0.71 },
  { name: "八重瀬町", pref: "沖縄県", code: "47362", br: 2.05, maint: 111.0, net: 1.13 },
  { name: "南風原町", pref: "沖縄県", code: "47350", br: 2.1, maint: 102.0, net: 0.95 },
  { name: "粕屋町", pref: "福岡県", code: "40349", br: 1.9, maint: 109.3, net: -0.55 },
];

const faq = [
  {
    q: "出生率が高い街は、2050年も人口が残るのですか？",
    a: "ゆるやかにその向きですが、保証にはなりません。区(政令市の区・東京23区)を除く1,655自治体で、合計特殊出生率と2050年人口維持率(2020年=100)の順位相関は0.20でした。出生率で4グループに分けると、維持率の中央値は出生率が低めのグループの60.1%から、高めのグループの69.5%へ上がります。一方で出生率1.8以上の73自治体のうち34は維持率70%未満で、維持率100%以上は9自治体だけでした。",
  },
  {
    q: "出生率が全国で最も高い徳之島町は、人口が保たれるのですか？",
    a: "鹿児島県徳之島町の出生率は2.25で対象自治体の中で最も高い一方、2050年の人口維持率は60.8%です。出生率の高さは「女性1人あたりの子どもの数」であり、子どもを産む世代そのものの人数や、進学・就職で町を離れる人の動きは含みません。同町の転入超過率は-1.45%で、若い世代の流出が出生率の強さを上回る形になっています。逆に千葉県流山市は出生率1.59で維持率120.9%と、転入が人口を押し上げる側の例です。",
  },
  {
    q: "では、2050年に人口が保たれる街は何が違うのですか？",
    a: "同じ1,655自治体では、転入超過率と維持率の順位相関が0.63、2020年時点の高齢化率と維持率の相関が-0.90でした。維持率100%以上の55自治体は、高齢化率の中央値が22.4%と全体の34.9%より大幅に低く、転入超過率の中央値も+0.25%です。ただし将来推計には過去の移動傾向を引き継ぐ仮定が含まれるため、転入超過率との相関の一部は推計の作り方による機械的なつながりです。それでも「いまの年齢構成」と「人の出入り」が、出生率単独より将来の人口を強く映していることは読み取れます。",
  },
];

function BandChart() {
  const max = 80;
  const barX = 230;
  const barMaxW = 320;
  return (
    <svg
      viewBox="0 0 640 274"
      style={{ width: "100%", height: "auto", display: "block" }}
      role="img"
      aria-label="出生率のグループごとの2050年人口維持率の中央値。出生率が低めのグループは60.1%、高めのグループは69.5%と、出生率が高いグループほど維持率はやや高いが、差は10ポイント未満"
    >
      <text x={320} y={24} textAnchor="middle" fontSize={15} fontWeight={700} fill="#111827">
        出生率のグループ × 2050年人口維持率の中央値(2020年=100)
      </text>
      {BANDS.map((r, i) => {
        const y = 48 + i * 54;
        const w = Math.max(6, (r.maint / max) * barMaxW);
        return (
          <g key={r.band}>
            <text x={barX - 10} y={y + 17} textAnchor="end" fontSize={13} fontWeight={600} fill="#111827">
              {r.band}
            </text>
            <rect x={barX} y={y} width={w} height={24} rx={4} fill={i === 3 ? "#db2777" : "#94a3b8"} />
            <text x={barX + w + 8} y={y + 17} fontSize={13} fontWeight={700} fill="#111827">
              {r.maint.toFixed(1)}%
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function CorrChart() {
  const items = [
    { label: "出生率 × 維持率", v: 0.2, color: "#db2777" },
    { label: "転入超過率 × 維持率", v: 0.63, color: "#2563eb" },
    { label: "高齢化率(2020年) × 維持率", v: -0.9, color: "#64748b" },
  ];
  const zeroX = 340;
  const scale = 240;
  return (
    <svg
      viewBox="0 0 640 220"
      style={{ width: "100%", height: "auto", display: "block" }}
      role="img"
      aria-label="2050年人口維持率との順位相関の比較。出生率は0.20、転入超過率は0.63、2020年の高齢化率は-0.90"
    >
      <text x={320} y={24} textAnchor="middle" fontSize={15} fontWeight={700} fill="#111827">
        何が2050年の人口維持率と結びつくか(順位相関、1,655自治体)
      </text>
      <line x1={zeroX} y1={40} x2={zeroX} y2={200} stroke="#cbd5e1" strokeWidth={1} />
      {items.map((r, i) => {
        const y = 56 + i * 50;
        const w = Math.abs(r.v) * scale;
        const x = r.v >= 0 ? zeroX : zeroX - w;
        return (
          <g key={r.label}>
            <text x={zeroX - scale - 12} y={y + 17} textAnchor="end" fontSize={12} fontWeight={600} fill="#111827">
              {r.label}
            </text>
            <rect x={x} y={y} width={w} height={24} rx={4} fill={r.color} />
            <text
              x={r.v >= 0 ? x + w + 8 : x - 8}
              y={y + 17}
              textAnchor={r.v >= 0 ? "start" : "end"}
              fontSize={13}
              fontWeight={700}
              fill="#111827"
            >
              {r.v.toFixed(2)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function TownTable({
  rows,
  caption,
}: {
  rows: typeof HIGH_BIRTH_BUT_SHRINKING;
  caption: string;
}) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={tbl}>
        <thead>
          <tr>
            <th style={{ ...th, textAlign: "left" }}>{caption}</th>
            <th style={thR}>出生率</th>
            <th style={thR}>2050年維持率</th>
            <th style={thR}>転入超過率</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((d) => (
            <tr key={d.code}>
              <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>
                <Link prefetch={false} href={`/city/${d.code}`} style={link}>
                  {d.name}
                </Link>
                <span style={{ color: "#6b7280", fontWeight: 400 }}>({d.pref})</span>
              </td>
              <td style={tdR}>{d.br.toFixed(2)}</td>
              <td style={tdR}>{d.maint.toFixed(1)}%</td>
              <td style={tdR}>
                {d.net >= 0 ? "+" : ""}
                {d.net.toFixed(2)}%
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Page() {
  return (
    <ArticleLayout
      title="子どもが多い街は2050年も人が残るのか｜出生率と人口維持率、徳之島町と流山市の例外"
      summary="合計特殊出生率と2050年人口維持率(2020年=100)を1,655自治体で掛け合わせると、順位相関は0.20と弱い関係でした。出生率2.25で最も高い徳之島町でも維持率は60.8%、出生率1.8以上の73自治体のうち34は70%未満です。一方、出生率1.59の流山市は120.9%。将来の人口を強く映していたのは出生率単独ではなく、いまの年齢構成と人の出入りでした。"
      heroLabel="出生率と2050年人口維持率の順位相関(1,655自治体)"
      heroValue="0.20"
      rankingLink="/ranking/birth-rate"
      path={PATH}
      tags={["child", "population", "migration"]}
      publishedAt="2026-12-11"
      dataNote="出生率は厚生労働省「人口動態保健所・市区町村別統計」の2018〜2022年の5年計による合計特殊出生率(当サイト収録値)です。2050年人口維持率は、国立社会保障・人口問題研究所「日本の地域別将来推計人口(令和5年推計)」の2050年推計人口を2020年人口で割った値で、出生中位・死亡中位の仮定に基づきます。対象は区(政令市の区・東京23区)を除き、両方のデータがある1,655自治体です。なお、ここでの数値は各自治体の立ち位置を知るための目安であり、自治体の優劣を示すものではありません。"
      top3={[
        { rank: 1, name: "出生率と2050年人口維持率の順位相関(転入超過率は0.63)", value: "0.20" },
        { rank: 2, name: "出生率2.25で最も高い徳之島町の2050年維持率", value: "60.8%" },
        { rank: 3, name: "出生率1.8以上の73自治体のうち、維持率70%未満", value: "34自治体" },
      ]}
    >
      <ArticleDataNote slug="birth-rate-future-population-analysis" />
      <div style={box}>
        <h2>結論:出生率の高さは、将来の人口を少しだけ映す。決めるのは年齢構成と人の出入り</h2>
        <p>
          「子どもの生まれる街は、将来も人口が残る」——移住先や子育て環境を
          考えるとき、出生率の高さは心強い材料に見えます。本記事では、
          厚生労働省の<strong>合計特殊出生率</strong>(2018〜2022年の5年計)と、
          国立社会保障・人口問題研究所の将来推計から計算した
          <strong>2050年人口維持率</strong>(2020年=100)を、区(政令市の区・東京23区)を除く
          <strong>1,655自治体</strong>で掛け合わせました。
        </p>
        <p>
          結果は、順位相関で<strong>0.20</strong>という弱い関係でした。
          出生率が高い街ほど維持率はやや高いものの、その結びつきは
          直感ほど強くありません。当サイトの
          <Link prefetch={false} href="/articles/birth-rate-income-analysis" style={link}>
            出生率と課税所得の掛け合わせ
          </Link>
          、
          <Link prefetch={false} href="/articles/migration-child" style={link}>
            転入超過率と子ども人口割合の分析
          </Link>
          、
          <Link prefetch={false} href="/articles/life-expectancy-future-population-analysis" style={link}>
            平均寿命と将来推計人口の掛け合わせ
          </Link>
          とあわせて読むと、「いまの街の姿」と「将来の人口」の関係が
          立体的に見えてきます。
        </p>
        <BandChart />
      </div>

      <div style={box}>
        <h2>グループで見ると:小さな階段。転入超過率はグループで変わらない</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>出生率のグループ</th>
                <th style={thR}>自治体数</th>
                <th style={thR}>出生率の中央値</th>
                <th style={thR}>維持率の中央値</th>
                <th style={thR}>転入超過率の中央値</th>
                <th style={thR}>高齢化率の中央値</th>
              </tr>
            </thead>
            <tbody>
              {BANDS.map((d) => (
                <tr key={d.band}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>{d.band}</td>
                  <td style={tdR}>{d.n.toLocaleString()}</td>
                  <td style={tdR}>{d.br.toFixed(2)}</td>
                  <td style={tdR}>{d.maint.toFixed(1)}%</td>
                  <td style={tdR}>{d.net.toFixed(2)}%</td>
                  <td style={tdR}>{d.elderly.toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          出生率で4グループに分けると、維持率の中央値は60.1%、60.6%、
          65.3%、69.5%と階段を上がります。全体の中央値は出生率1.41、
          維持率64.0%でした。階段は実在しますが、最も低いグループと
          高いグループの差は9.4ポイントにとどまります。
        </p>
        <p>
          注目したいのは、転入超過率の中央値がどのグループでも
          -0.33%〜-0.46%とほぼ変わらないことです。実際、出生率と
          転入超過率の順位相関は-0.01で、ほぼ無関係でした。
          「子どもが生まれる街」と「人が入ってくる街」は、
          別の顔ぶれなのです。この2つが重なるかどうかで、
          将来の人口の見え方は大きく変わります。
        </p>
      </div>

      <div style={box}>
        <h2>例外1:出生率が高くても、人口は大きく減る推計の街</h2>
        <TownTable rows={HIGH_BIRTH_BUT_SHRINKING} caption="出生率が高いのに維持率が低めの街" />
        <p>
          出生率1.8以上の自治体は73ありますが、そのうち
          <strong>34は維持率70%未満</strong>で、100%以上は9自治体だけでした。
          鹿児島県<strong>徳之島町</strong>は出生率2.25で対象自治体の中で
          最も高いのに、維持率は60.8%。長崎県<strong>対馬市</strong>
          (1.87・46.8%)、<strong>平戸市</strong>(1.92・49.3%)、
          熊本県<strong>山都町</strong>(1.81・40.5%)も同じ構図です。
        </p>
        <p>
          理由は出生率の定義にあります。合計特殊出生率は
          「女性1人が生涯に産む子どもの数」の目安で、
          子どもを産む世代そのものの人数は含みません。
          若い世代が進学・就職で離れ、残った世代が子どもを
          多く産んでいても、出生率と出生数は別々に動きます。
          上の表の街はいずれも転入超過率がマイナスで、
          人の流出が出生率の強さを上回っています。
          これは街の価値の話ではなく、人口の「流れ」と
          「産み方」が別の物差しだということです。
        </p>
      </div>

      <div style={box}>
        <h2>例外2:出生率が低めでも、人口が保たれる推計の街</h2>
        <TownTable rows={LOW_BIRTH_BUT_HOLDING} caption="出生率が低めでも維持率100%以上の街" />
        <p>
          逆の例外もあります。東京都<strong>武蔵野市</strong>は出生率1.09でも
          維持率105.8%、<strong>三鷹市</strong>(1.09・103.6%)、
          <strong>調布市</strong>(1.13・104.4%)、福岡県<strong>福岡市</strong>
          (1.19・100.6%)も、2050年も2020年以上の人口が推計されています。
          維持率100%以上の自治体は全体で55あり、その出生率の中央値は
          1.52と全体(1.41)よりは高いものの、転入超過率の中央値は
          +0.25%、高齢化率の中央値は22.4%と、全体の34.9%を
          大幅に下回ります。
        </p>
        <p>
          つまり人口が保たれる街の共通点は、「いま若い世代が多く、
          人が入ってきている」ことでした。出生率が平均的でも、
          働く世代と子育て世代の流入が続く街では、
          次の世代の親の数そのものが補われ続けます
          (<strong>推察</strong>を含む読み解きです)。
        </p>
      </div>

      <div style={box}>
        <h2>両方がそろう街:出生率も維持率も高い顔ぶれ</h2>
        <TownTable rows={BOTH_HIGH} caption="出生率と維持率の両方が高い街" />
        <p>
          千葉県<strong>流山市</strong>は出生率1.59で維持率120.9%と、
          人口3万人以上の自治体の中で維持率が最も高い街です。
          沖縄県<strong>八重瀬町</strong>(2.05・111.0%)、
          <strong>南風原町</strong>(2.10・102.0%)のように、
          出生率1.8以上で維持率100%以上の9自治体の多くは沖縄県に
          集まっています。福岡県<strong>粕屋町</strong>(1.90・109.3%)は
          転入超過率がマイナスでも維持率が高い例で、若い年齢構成が
          将来の人口を支える形です。
        </p>
        <p>
          子育て世帯の移住先として見るなら、出生率の高さだけでなく、
          「同世代が入ってきているか」「いまの年齢構成は若いか」を
          あわせて確認することが、将来の街の姿を読み違えない
          コツになります。
        </p>
      </div>

      <div style={box}>
        <h2>読み解き:将来の人口を映すのは、年齢構成と人の出入り</h2>
        <CorrChart />
        <ul>
          <li>
            <strong>年齢構成が最も強く結びつく:</strong>
            2020年時点の高齢化率と維持率の順位相関は-0.90でした。
            いま高齢化が進んでいる街は、将来推計でも人口が
            減りやすい。ただし推計は現在の年齢構成を出発点に
            組み立てられるため、この強さの一部は推計の作り方に
            よる機械的なつながりです
          </li>
          <li>
            <strong>転入超過率は0.63。ただし留保つき:</strong>
            人が入ってくる街ほど維持率が高い関係ははっきりしています。
            将来推計には過去の移動傾向を引き継ぐ仮定が含まれるため、
            相関の一部は機械的なつながりですが、移住先選びでは
            「いま人が選んでいる街か」を見る物差しとして実用的です
          </li>
          <li>
            <strong>出生率は「産み方」、維持率は「人の総量」:</strong>
            出生率0.20という弱さは、出生率が無意味という意味では
            ありません。子育てのしやすさや家族の暮らし方を映す
            物差しとしては大切で、将来の人口という別の問いには
            年齢構成と人の出入りを重ねて見る必要がある、という
            役割分担の話です。個別の値は
            <Link prefetch={false} href="/ranking/birth-rate" style={link}>
              出生率ランキング
            </Link>
            と各自治体ページで確認できます
          </li>
        </ul>
      </div>

      <div style={box}>
        <h2>子どもが多い街は、2050年も人が残るのかの集計方法と、この数字で言えないこと</h2>
        <p>
          出生率は厚生労働省「人口動態保健所・市区町村別統計」の
          2018〜2022年の5年計による合計特殊出生率で、直近単年の
          全国値とは算出方法が異なります。2050年人口維持率は、
          国立社会保障・人口問題研究所「日本の地域別将来推計人口
          (令和5年推計)」の2050年推計人口を2020年人口で割った値です。
          推計は出生中位・死亡中位の仮定に基づき、移動についても
          過去の傾向を引き継ぐ仮定が含まれます。そのため転入超過率や
          高齢化率との相関の一部は、推計の組み立てによる機械的な
          つながりであり、因果関係を示すものではありません。
          対象は区(政令市の区・東京23区)を除く1,655自治体で、出生率のデータが
          ない自治体と、福島県浜通り地域など個別推計のない自治体は
          含まれません。転入超過率は当サイト収録の転入者数・転出者数を
          人口で割った値です。相関は順位に基づく Spearman の
          順位相関係数です。
        </p>
        <CompareCTA />
      </div>

      <div style={box}>
        <h2>徳之島町と流山市——出生率の両端にある例外</h2>
        <p>出生率が最も高い徳之島町(2.25)でも2050年の人口維持率は60.8%にとどまり、出生率1.8以上の73自治体のうち34は維持率70%未満でした。逆に出生率1.59の流山市は120.9%です。この対比が示すのは、出生率は「女性1人あたりの子どもの数」であって、子どもを産む世代そのものの人数や、進学・就職で出ていく人の流れを含まないということです。島しょ部では若い世代の流出が、都市近郊では子育て世代の流入が、将来人口を大きく左右します。</p>
        <p>推計の前提は国立社会保障・人口問題研究所<a href="https://www.ipss.go.jp/pp-shicyoson/j/shicyoson23/t-page.asp" target="_blank" rel="noopener noreferrer" style={link}>「日本の地域別将来推計人口(令和5年推計)」</a>で確認できます。出生中位・死亡中位の仮定に基づく見通しであり、移住政策や企業立地で前提が変われば結果も変わります。</p>
        <p>判断してよいのは「出生率が高い街は将来人口の面で少し有利な傾向がある」までで、「出生率が高いから人口は残る」とは言えません。次の一手は、候補地の年齢構成(20〜39歳の割合)と直近の転入超過を出生率と並べて見ることです。3つがそろって初めて、将来の姿の見当がつきます。</p>
      </div>

      <div style={box}>
        <h2>子どもが多い街は、2050年も人が残るのかの疑問に答える</h2>
        {faq.map((f) => (
          <p key={f.q}>
            <strong>Q. {f.q}</strong>
            <br />
            A. {f.a}
          </p>
        ))}
      </div>

      <ArticlePrimarySource
        source="秋田県「移住支援金制度について」"
        quote="転入先の市町村に、移住支援金の申請日から5年以上、継続して居住する意思を有していること"
        href="https://www.pref.akita.lg.jp/pages/archive/56289"
        reading="出生率や将来推計は街の将来像の入口にすぎません。移住を前提に候補を絞る場合は、支援制度の居住条件のように、数年単位の拘束を伴う具体条件を公式要綱で確認することが、推計の数字より先に効く場合があります。制度の要件は市町村ごとに異なるため、転入前の確認が前提です。"
      />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />
    </ArticleLayout>
  );
}

const box: React.CSSProperties = { background: "#fff", padding: 16, borderRadius: 12, border: "1px solid #e5e7eb", marginBottom: 20, lineHeight: 1.9 };
const tbl: React.CSSProperties = { width: "100%", borderCollapse: "collapse", fontSize: 14 };
const th: React.CSSProperties = { padding: "8px 10px", borderBottom: "2px solid #e5e7eb", textAlign: "center", whiteSpace: "nowrap" };
const thR: React.CSSProperties = { ...th, textAlign: "right" };
const td: React.CSSProperties = { padding: "8px 10px", borderBottom: "1px solid #f3f4f6", textAlign: "center" };
const tdR: React.CSSProperties = { ...td, textAlign: "right", fontVariantNumeric: "tabular-nums" };
const link: React.CSSProperties = { color: "#2563eb", textDecoration: "underline" };
