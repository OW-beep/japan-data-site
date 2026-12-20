import Link from "next/link";
import ArticleDataNote from "@/lib/ArticleDataNote";

import ArticleLayout from "@/components/ArticleLayout";
import JsonLd from "@/components/JsonLd";
import CompareCTA from "@/components/CompareCTA";

const PATH = "/articles/life-expectancy-future-population-analysis";

// 平均寿命(厚生労働省「令和2年市区町村別生命表」、当サイト収録値。男女平均は当サイトで算出)と、
// 2050年人口の2020年比(国立社会保障・人口問題研究所「日本の地域別将来推計人口(令和5年推計)」、
// 当サイト収録値)を、両方のデータがある1,875自治体で掛け合わせた集計(2026-12-09に実データから計算)。
// 順位相関(Spearman):男女平均 0.38、男性 0.38、女性 0.31。
const BANDS = [
  { band: "下位25%(大きく減る街)", n: 468, ratio: 47.3, le: 84.15, male: 81.0, female: 87.3 },
  { band: "25〜50%", n: 468, ratio: 59.6, le: 84.35, male: 81.2, female: 87.5 },
  { band: "50〜75%", n: 468, ratio: 74.0, le: 84.55, male: 81.5, female: 87.6 },
  { band: "上位25%(保たれる街)", n: 471, ratio: 92.2, le: 84.8, male: 81.8, female: 87.8 },
];

const KEEP_AND_LONG_LIFE = [
  { name: "川崎市 麻生区", pref: "神奈川県", code: "14137", le: 86.6, ratio: 105 },
  { name: "草津市", pref: "滋賀県", code: "25206", le: 86.2, ratio: 100 },
  { name: "世田谷区", pref: "東京都", code: "13112", le: 86.1, ratio: 105 },
  { name: "武蔵野市", pref: "東京都", code: "13203", le: 86.0, ratio: 106 },
  { name: "流山市", pref: "千葉県", code: "12220", le: 85.5, ratio: 121 },
  { name: "中央区", pref: "東京都", code: "13102", le: 85.2, ratio: 125 },
];

const LONG_LIFE_BUT_SHRINKING = [
  { name: "伊那市", pref: "長野県", code: "20209", le: 86.0, ratio: 76 },
  { name: "河合町", pref: "奈良県", code: "29427", le: 85.7, ratio: 58 },
  { name: "豊能町", pref: "大阪府", code: "27321", le: 85.5, ratio: 41 },
  { name: "奥出雲町", pref: "島根県", code: "32343", le: 85.4, ratio: 48 },
  { name: "飯山市", pref: "長野県", code: "20213", le: 85.3, ratio: 53 },
];

const faq = [
  {
    q: "長生きの街は、人口も減りにくいのですか？",
    a: "傾向としては、その通りです。両方のデータがある1,875自治体で比べると、平均寿命(男女平均)と2050年人口の2020年比の順位相関は0.38でした。2050年の人口が保たれる上位25%の自治体では平均寿命の中央値が84.80歳、大きく減る下位25%では84.15歳と、グループの階段は一貫しています。2050年も人口が維持・増加する104自治体では、平均寿命の中央値が84.85歳と全体の中央値(84.45歳)を上回り、その79自治体は全体の中央値以上の寿命でした。ただし差は大きなものではなく、寿命だけで将来人口は決まりません。",
  },
  {
    q: "長生きなのに、人口が大きく減る街もありますか？",
    a: "あります。平均寿命が上位10%に入りながら、2050年に人口が4割以上減る推計の自治体は、人口5,000人以上のものだけで11あります。長野県伊那市(平均寿命86.0歳・2050年は2020年比76%)、大阪府豊能町(85.5歳・41%)、島根県奥出雲町(85.4歳・48%)などです。いま住む人の寿命が長くても、若い世代の転出と出生の少なさが進めば、街の人口は減っていきます。長生きと人口維持は、重なるけれど別の話です。",
  },
  {
    q: "なぜ長生きの街ほど人口が保たれる傾向があるのですか？",
    a: "理由は1つではありません。将来推計は死亡の仮定を置いて計算されるため、亡くなる人が少ない街は、それだけでも人口が減りにくいという仕組みの面があります(これは推計の構造から言えることです)。加えて、平均寿命が長い街には大都市圏の住宅地が多く、子育て世代の転入が続いている街と重なりやすいことも、データからは読み取れます。ただし、どの要因がどれだけ効いているかは、このデータだけでは切り分けられません。",
  },
];

function BandChart() {
  const max = 90;
  const barX = 250;
  const barMaxW = 300;
  return (
    <svg
      viewBox="0 0 640 274"
      style={{ width: "100%", height: "auto", display: "block" }}
      role="img"
      aria-label="2050年人口の増減グループごとの平均寿命(男女平均)の中央値。大きく減る街のグループは84.15歳、保たれる街のグループは84.80歳と、人口が保たれるグループほど平均寿命が長い"
    >
      <text x={320} y={24} textAnchor="middle" fontSize={15} fontWeight={700} fill="#111827">
        2050年人口のグループ × 平均寿命(男女平均)の中央値
      </text>
      {BANDS.map((r, i) => {
        const y = 48 + i * 54;
        const w = Math.max(6, (r.le / max) * barMaxW);
        return (
          <g key={r.band}>
            <text x={barX - 10} y={y + 17} textAnchor="end" fontSize={13} fontWeight={600} fill="#111827">
              人口 {r.band}
            </text>
            <rect x={barX} y={y} width={w} height={24} rx={4} fill={i === 3 ? "#2563eb" : "#94a3b8"} />
            <text x={barX + w + 8} y={y + 17} fontSize={13} fontWeight={700} fill="#111827">
              {r.le.toFixed(2)}歳
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function Page() {
  return (
    <ArticleLayout
      title="長生きの街は2050年も人が残るのか｜平均寿命と将来推計人口、伊那市の例外"
      summary="平均寿命と2050年人口の2020年比を1,875自治体で掛け合わせると、順位相関は0.38。2050年も人口が保たれるグループは平均寿命の中央値が84.80歳、大きく減るグループは84.15歳でした。人口が維持・増加する104自治体の中央値は84.85歳です。ただし平均寿命が全国上位の伊那市(86.0歳)でも2050年は76%まで減る推計で、長生きと人口維持は重なるけれど別の話でした。"
      heroLabel="平均寿命と2050年人口維持率の順位相関(1,875自治体)"
      heroValue="0.38"
      rankingLink="/ranking/life-expectancy"
      path={PATH}
      tags={["population"]}
      publishedAt="2026-12-09"
      dataNote="平均寿命は厚生労働省「令和2年市区町村別生命表」(2020年時点)の当サイト収録値で、男女平均は当サイトで算出しました。将来人口は国立社会保障・人口問題研究所「日本の地域別将来推計人口(令和5(2023)年推計)」(出生中位・死亡中位)の2050年人口を2020年人口で割った値です。対象は両方のデータがある1,875自治体(政令指定都市の区を含みます)。なお、ここでの数値は各自治体の立ち位置を知るための目安であり、自治体の優劣を示すものではありません。"
      top3={[
        { rank: 1, name: "平均寿命と2050年人口維持率の順位相関", value: "0.38" },
        { rank: 2, name: "2050年も人口が維持・増加する自治体の平均寿命の中央値(全体は84.45歳)", value: "84.85歳" },
        { rank: 3, name: "平均寿命が上位10%なのに2050年に4割以上減る自治体(人口5,000人以上)", value: "11自治体" },
      ]}
    >
      <ArticleDataNote slug="life-expectancy-future-population-analysis" />
      <div style={box}>
        <h2>結論:長生きの街ほど、人口は保たれやすい。ただし重なるだけ</h2>
        <p>
          人が長生きする街は、将来もにぎわいを保てるのでしょうか。
          本記事では、厚生労働省「令和2年市区町村別生命表」の
          <strong>平均寿命</strong>と、国立社会保障・人口問題研究所の
          将来推計による<strong>2050年人口の2020年比</strong>を、
          両方のデータがある<strong>1,875自治体</strong>で
          掛け合わせました。
        </p>
        <p>
          結果は、順位相関で<strong>0.38</strong>という、
          中程度の正の関係でした。2050年の人口が保たれる街ほど、
          いまの平均寿命も長い傾向があります。
          当サイトでは以前、
          <Link prefetch={false} href="/articles/future-population-fiscal-analysis" style={link}>
            2050年の人口と財政力の掛け合わせ
          </Link>
          で相関0.73を確認していますが、寿命との関係は
          それよりゆるやかです。将来の人口は財政ほどには
          寿命と結びついていません。
          また、同じ平均寿命を使った
          <Link prefetch={false} href="/articles/life-expectancy-income-analysis" style={link}>
            平均寿命と課税所得の掛け合わせ
          </Link>
          もあわせてご覧ください。
        </p>
        <BandChart />
      </div>

      <div style={box}>
        <h2>グループで見ると:人口が保たれる街ほど、寿命も長い階段</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>2050年人口のグループ</th>
                <th style={thR}>自治体数</th>
                <th style={thR}>2050年/2020年の中央値</th>
                <th style={thR}>平均寿命の中央値(男女平均)</th>
                <th style={thR}>男性</th>
                <th style={thR}>女性</th>
              </tr>
            </thead>
            <tbody>
              {BANDS.map((d) => (
                <tr key={d.band}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>{d.band}</td>
                  <td style={tdR}>{d.n.toLocaleString()}</td>
                  <td style={tdR}>{d.ratio.toFixed(1)}%</td>
                  <td style={tdR}>{d.le.toFixed(2)}歳</td>
                  <td style={tdR}>{d.male.toFixed(1)}歳</td>
                  <td style={tdR}>{d.female.toFixed(1)}歳</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          2050年人口の比率で4つのグループに分けると、
          平均寿命の中央値は84.15歳、84.35歳、84.55歳、84.80歳と、
          人口が保たれるグループほど長い階段が見えます。
          男女別でも同じ向きで、男性の順位相関は0.38、
          女性は0.31でした。
        </p>
        <p>
          2050年も人口が維持・増加する自治体は<strong>104</strong>あり、
          その平均寿命の中央値は84.85歳と、全体の中央値(84.45歳)を
          上回ります。104のうち79は、平均寿命も全体の中央値以上でした。
          長生きの街の代表である神奈川県<strong>川崎市麻生区</strong>
          (平均寿命86.6歳で全国1位)は2050年も105%と人口が増える推計で、
          滋賀県<strong>草津市</strong>(86.2歳)も100%と維持組です。
        </p>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>長生きで、人口も保たれる街</th>
                <th style={thR}>平均寿命(男女平均)</th>
                <th style={thR}>2050年/2020年</th>
              </tr>
            </thead>
            <tbody>
              {KEEP_AND_LONG_LIFE.map((d) => (
                <tr key={d.code}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>
                    <Link prefetch={false} href={`/city/${d.code}`} style={link}>
                      {d.name}
                    </Link>
                    <span style={{ color: "#6b7280", fontWeight: 400 }}>({d.pref})</span>
                  </td>
                  <td style={tdR}>{d.le.toFixed(1)}歳</td>
                  <td style={tdR}>{d.ratio}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div style={box}>
        <h2>例外:長生きでも、人口が大きく減る街</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>自治体</th>
                <th style={thR}>平均寿命(男女平均)</th>
                <th style={thR}>2050年/2020年</th>
              </tr>
            </thead>
            <tbody>
              {LONG_LIFE_BUT_SHRINKING.map((d) => (
                <tr key={d.code}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>
                    <Link prefetch={false} href={`/city/${d.code}`} style={link}>
                      {d.name}
                    </Link>
                    <span style={{ color: "#6b7280", fontWeight: 400 }}>({d.pref})</span>
                  </td>
                  <td style={tdR}>{d.le.toFixed(1)}歳</td>
                  <td style={tdR}>{d.ratio}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          一方で、平均寿命が上位10%に入りながら、2050年には人口が
          4割以上減る推計の自治体も、人口5,000人以上のものだけで
          <strong>11</strong>あります。長野県<strong>伊那市</strong>は
          平均寿命86.0歳と全国トップ級ですが、2050年は76%まで
          減る推計です。大阪府<strong>豊能町</strong>(85.5歳・41%)、
          島根県<strong>奥出雲町</strong>(85.4歳・48%)も同じ顔ぶれです。
        </p>
        <p>
          長野県や島根県のように平均寿命の長い地域には、
          高齢の住民が多く、若い世代の転出が続いてきた街も
          含まれます。いま住む人の寿命が長いことと、
          次の世代がその街に残る・集まることは、別の動きです。
          「長生きの街」がそのまま「将来も人が残る街」には
          ならない点が、この掛け合わせの一番の発見でした。
        </p>
      </div>

      <div style={box}>
        <h2>読み解き:関係の半分は「推計の仕組み」、残りは街の顔ぶれ</h2>
        <ul>
          <li>
            <strong>推計の仕組みによるつながり:</strong>
            将来推計人口は、年齢ごとの死亡率に仮定を置いて
            計算されます。亡くなる人が少ない街は、それだけでも
            人口が減りにくくなります。相関0.38の一部は、
            この仕組みから生まれる機械的なつながりと
            考えられます(これは推計の構造に基づく読み解きです)
          </li>
          <li>
            <strong>大都市圏の住宅地という共通の顔ぶれ:</strong>
            平均寿命の上位には、麻生区・青葉区・世田谷区など
            大都市圏の住宅地が多く並びます。これらは子育て世代の
            転入が続く街でもあり、「長生き」と「人口維持」が
            同じ街に重なって見える背景には、立地という
            共通要因がある可能性があります(<strong>推察</strong>)
          </li>
          <li>
            <strong>街選びでは、寿命と将来人口を分けて見る:</strong>
            老後の移住先を考えるなら、平均寿命は「いまの住民の
            健康水準」の物差し、将来人口は「街のサービスや
            にぎわいが続くか」の物差しです。個別の自治体の
            平均寿命は
            <Link prefetch={false} href="/ranking/life-expectancy" style={link}>
              平均寿命ランキング
            </Link>
            で確認できます。2つの街を並べて比べたいときは
            比較ツールも使えます
          </li>
        </ul>
      </div>

      <div style={box}>
        <h2>長生きの街は、2050年も人が残るのかの集計方法と、この数字で言えないこと</h2>
        <p>
          平均寿命は厚生労働省「令和2年市区町村別生命表」(2020年時点)の
          0歳の平均余命で、小規模自治体にはベイズ推定が使われています。
          将来人口は国立社会保障・人口問題研究所の令和5(2023)年推計
          (出生中位・死亡中位)で、2020年国勢調査の人口を基準に
          2050年の推計人口を割った比率を使いました。
          推計は将来の仮定に基づくもので、実際の人口の動きとは
          異なる場合があります。また、推計には死亡率の仮定が
          含まれるため、平均寿命との関係には仕組み上の
          つながりが含まれる点にご注意ください。
          相関は順位に基づく Spearman の順位相関係数で、
          因果関係を示すものではありません。
        </p>
        <CompareCTA />
      </div>

      <div style={box}>
        <h2>伊那市という例外——長生きでも人口は減る推計</h2>
        <p>平均寿命が全国上位の伊那市(86.0歳)でも2050年人口は76%まで減る推計で、人口が維持・増加する104自治体の平均寿命の中央値は84.85歳でした。相関0.38の半分は推計の仕組み(死亡率の仮定が将来人口に組み込まれていること)で説明でき、残りは街の顔ぶれの重なりです。長生きの街がそのまま人口を保つわけではないことが、伊那市のような例外から分かります。</p>
        <p>推計の前提は国立社会保障・人口問題研究所<a href="https://www.ipss.go.jp/pp-shicyoson/j/shicyoson23/t-page.asp" target="_blank" rel="noopener noreferrer" style={link}>「日本の地域別将来推計人口(令和5年推計)」</a>、平均寿命は厚生労働省<a href="https://www.mhlw.go.jp/toukei/saikin/hw/life/ckts20/" target="_blank" rel="noopener noreferrer" style={link}>「令和2年市区町村別生命表」</a>の推定値です。対象1,875自治体には政令指定都市の区が含まれ、他の記事の母数とは単位が違います。</p>
        <p>判断してよいのは「長生きの街ほど人口が保たれやすい傾向がある」までで、平均寿命から将来人口を判断することはできません。次の一手は、候補地の年齢構成と転入超過を将来推計と並べて見ることです。</p>
      </div>

      <div style={box}>
        <h2>長生きの街は、2050年も人が残るのかの疑問に答える</h2>
        {faq.map((f) => (
          <p key={f.q}>
            <strong>Q. {f.q}</strong>
            <br />
            A. {f.a}
          </p>
        ))}
      </div>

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
