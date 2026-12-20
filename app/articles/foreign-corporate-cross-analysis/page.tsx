import Link from "next/link";
import ArticlePrimarySource from "@/components/ArticlePrimarySource";
import ArticleDataNote from "@/lib/ArticleDataNote";

import ArticleLayout from "@/components/ArticleLayout";
import JsonLd from "@/components/JsonLd";
import CompareCTA from "@/components/CompareCTA";

const PATH = "/articles/foreign-corporate-cross-analysis";

// 外国人比率(令和2年(2020年)国勢調査、当サイト収録値)と、
// 人口1,000人あたりの新設法人数(国税庁「法人番号公表サイト」全件データの直近12か月集計、当サイト収録値)を、
// 人口3,000人以上で両方のデータがある1,553自治体で掛け合わせた集計(2026-12-08に実データから計算)
const BANDS = [
  { band: "1%未満", n: 783, newPer: 0.53 },
  { band: "1〜2%", n: 473, newPer: 0.65 },
  { band: "2〜3%", n: 169, newPer: 0.68 },
  { band: "3〜5%", n: 88, newPer: 0.76 },
  { band: "5%以上", n: 40, newPer: 0.73 },
];

const HIGH_RATIO_LOW_NEW = [
  { name: "川上村", pref: "長野県", code: "20304", fx: 18.99, newCount: 2, net: -2, newPer: 0.46 },
  { name: "大泉町", pref: "群馬県", code: "10524", fx: 17.56, newCount: 27, net: -2, newPer: 0.64 },
  { name: "南牧村", pref: "長野県", code: "20305", fx: 13.94, newCount: 1, net: 0, newPer: 0.31 },
];

const RESORT_HIGH_NEW = [
  { name: "ニセコ町", pref: "北海道", code: "01395", fx: 4.85, newCount: 25, net: 19, newPer: 4.93 },
  { name: "白馬村", pref: "長野県", code: "20485", fx: 3.41, newCount: 42, net: 22, newPer: 4.9 },
  { name: "倶知安町", pref: "北海道", code: "01400", fx: 3.89, newCount: 54, net: 34, newPer: 3.57 },
  { name: "軽井沢町", pref: "長野県", code: "20321", fx: 2.05, newCount: 75, net: 39, newPer: 3.91 },
];

const faq = [
  {
    q: "外国人が多い自治体ほど、新しくできる会社は多いのですか？",
    a: "人口3,000人以上の1,553自治体で比べると、外国人比率と人口1,000人あたり新設法人数の順位相関は0.30で、ゆるやかな正の関係がありました。外国人比率1%未満の自治体では新設法人数の中央値が人口1,000人あたり0.53件、3〜5%の自治体では0.76件と、比率が高いグループほど新設が多い傾向です。ただし比率5%以上のグループでは0.73件と頭打ちで、比率が全国トップ級でも新設が少ない自治体もあります。",
  },
  {
    q: "外国人比率が全国で最も高い自治体では、会社の新設も多いのですか？",
    a: "いいえ。外国人比率が全国最高の長野県川上村(18.99%)は、直近12か月の新設法人が2件で、閉鎖4件を下回る純減でした。2位の群馬県大泉町(17.56%)も新設27件に対し純減2件です。農業や製造業の働き手として外国人住民が多い自治体では、住民の多さがそのまま起業の多さにはつながっていません。",
  },
  {
    q: "外国人比率が高く、会社の新設も多い自治体はありますか？",
    a: "あります。北海道ニセコ町(外国人比率4.85%・人口1,000人あたり新設4.93件)、長野県白馬村(3.41%・4.90件)、北海道倶知安町(3.89%・3.57件)など、国際的なリゾート地で両方が高い自治体が目立ちます。新設の多さは全体の中央値(0.61件)の6〜8倍です。外国人観光客や移住者を相手にする宿泊・飲食・サービス業の開業が関係している可能性があります。",
  },
];

function BandChart() {
  const max = 0.8;
  const barX = 250;
  const barMaxW = 330;
  return (
    <svg
      viewBox="0 0 640 274"
      style={{ width: "100%", height: "auto", display: "block" }}
      role="img"
      aria-label="外国人比率の帯域ごとの、人口1,000人あたり新設法人数の中央値。1%未満は0.53件、1から2%は0.65件、2から3%は0.68件、3から5%は0.76件、5%以上は0.73件"
    >
      <text x={320} y={24} textAnchor="middle" fontSize={15} fontWeight={700} fill="#111827">
        外国人比率の帯域 × 新設法人数(人口1,000人あたり・中央値)
      </text>
      {BANDS.map((r, i) => {
        const y = 48 + i * 44;
        const w = Math.max(6, (r.newPer / max) * barMaxW);
        return (
          <g key={r.band}>
            <text x={barX - 10} y={y + 17} textAnchor="end" fontSize={13} fontWeight={600} fill="#111827">
              外国人比率 {r.band}
            </text>
            <rect x={barX} y={y} width={w} height={24} rx={4} fill={i === 3 ? "#2563eb" : "#94a3b8"} />
            <text x={barX + w + 8} y={y + 17} fontSize={13} fontWeight={700} fill="#111827">
              {r.newPer.toFixed(2)}件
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
      title="外国人が多い街ほど会社は生まれるのか｜外国人比率と新設法人、川上村とニセコ町の違い"
      summary="外国人比率と人口1,000人あたりの新設法人数を1,553自治体で掛け合わせると、順位相関は0.30。比率が高いグループほど新設は多いものの、5%以上では頭打ちでした。比率が全国1位の川上村(18.99%)は新設2件で純減の一方、ニセコ町・白馬村など国際リゾートは比率3〜5%で新設が中央値の6〜8倍。「外国人が多い」の中身の違いが、起業の活発さを分けていました。"
      heroLabel="外国人比率と新設法人数の順位相関(1,553自治体)"
      heroValue="0.30"
      rankingLink="/ranking/foreign-population"
      path={PATH}
      tags={["international", "industry"]}
      publishedAt="2026-12-08"
      dataNote="外国人比率は令和2年(2020年)国勢調査に基づく当サイト収録値。新設法人数は国税庁「法人番号公表サイト」の全件データから集計した直近12か月の新設件数(当サイト収録値)で、人口1,000人あたりに換算しています。対象は人口3,000人以上で両方のデータがある1,553自治体です。なお、ここでの数値は各自治体の立ち位置を知るための目安であり、自治体の優劣を示すものではありません。"
      top3={[
        { rank: 1, name: "外国人比率が全国で最も高い 川上村(長野県)", value: "18.99%" },
        { rank: 2, name: "比率3〜5%の自治体の新設法人数の中央値(人口1,000人あたり)", value: "0.76件" },
        { rank: 3, name: "ニセコ町(北海道)の新設法人数(人口1,000人あたり、全体中央値の約8倍)", value: "4.93件" },
      ]}
    >
      <ArticleDataNote slug="foreign-corporate-cross-analysis" />
      <div style={box}>
        <h2>結論:関係はある。ただし「比率が高いほど増える」は途中まで</h2>
        <p>
          外国人住民が多い街は、経済も活発で、新しい会社も生まれやすい——
          そんなイメージは、データの上ではどこまで本当でしょうか。
          本記事では、<strong>外国人比率</strong>(2020年国勢調査)と、
          人口1,000人あたりの<strong>新設法人数</strong>(国税庁の法人番号データ、
          直近12か月)を、人口3,000人以上で両方のデータがある
          <strong>1,553自治体</strong>で掛け合わせました。
        </p>
        <p>
          結果は、順位相関で<strong>0.30</strong>という、ゆるやかな正の関係でした。
          外国人比率が高いグループほど新設法人は多い傾向は確かにあります。
          ただし、比率が上がり続ければ新設も増え続けるわけではなく、
          比率5%以上のグループでは頭打ちになります。
          当サイトでは以前、
          <Link prefetch={false} href="/articles/foreign-population-cross-analysis" style={link}>
            外国人比率と人口増減の掛け合わせ
          </Link>
          も分析していますが、「人口が減りにくい」と「会社が生まれる」は
          別の顔を持っていました。
        </p>
        <BandChart />
      </div>

      <div style={box}>
        <h2>帯域ごとに見ると:3〜5%でピーク、5%以上は頭打ち</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>外国人比率</th>
                <th style={thR}>自治体数</th>
                <th style={thR}>新設法人数の中央値(人口1,000人あたり)</th>
              </tr>
            </thead>
            <tbody>
              {BANDS.map((d) => (
                <tr key={d.band}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>{d.band}</td>
                  <td style={tdR}>{d.n.toLocaleString()}</td>
                  <td style={tdR}>{d.newPer.toFixed(2)}件</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          全体の中央値は人口1,000人あたり0.61件です。
          比率1%未満のグループ(0.53件)から3〜5%のグループ(0.76件)までは、
          比率が高いほど新設が多いという階段がはっきり見えます。
          ところが5%以上のグループは0.73件と、3〜5%を下回りました。
          比率の最上位には、後述するように「働き手として外国人が多い街」が
          混ざっているためと考えられます。
        </p>
        <p>
          なお、新設法人数そのものは自治体の規模と都心への事業所集積に
          大きく左右されます。東京都千代田区は人口1,000人あたり66.06件と
          桁違いの値で、このような外れ値に引っ張られないよう、
          本記事では平均ではなく中央値と順位相関で関係を見ています。
        </p>
      </div>

      <div style={box}>
        <h2>例外1:外国人比率が全国トップ級でも、新設が少ない街</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>自治体</th>
                <th style={thR}>外国人比率</th>
                <th style={thR}>新設法人(直近12か月)</th>
                <th style={thR}>純増減</th>
                <th style={thR}>人口1,000人あたり新設</th>
              </tr>
            </thead>
            <tbody>
              {HIGH_RATIO_LOW_NEW.map((d) => (
                <tr key={d.code}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>
                    <Link prefetch={false} href={`/city/${d.code}`} style={link}>
                      {d.name}
                    </Link>
                    <span style={{ color: "#6b7280", fontWeight: 400 }}>({d.pref})</span>
                  </td>
                  <td style={tdR}>{d.fx.toFixed(2)}%</td>
                  <td style={tdR}>{d.newCount}件</td>
                  <td style={tdR}>{d.net > 0 ? `+${d.net}` : d.net}件</td>
                  <td style={tdR}>{d.newPer.toFixed(2)}件</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          外国人比率が全国で最も高い長野県<strong>川上村</strong>(18.99%)は、
          レタス栽培で知られる農業の村です。新設法人は直近12か月で2件、
          閉鎖4件を下回り、純減でした。
          比率2位の群馬県<strong>大泉町</strong>(17.56%)は製造業の工場が集まる街で、
          新設27件は人口比では全体の中央値並み、純増減ではマイナスです。
          比率5%以上の40自治体のうち、13自治体は新設法人数が
          全体の中央値を下回っていました。
        </p>
        <p>
          これらの街の外国人住民の多くは、農業や工場の「働き手」として
          暮らしていると考えられます。働き手が多いことは地域の産業を
          支えていますが、それ自体は新しい法人の設立には直結しません。
          比率の高さだけを見ると、この違いは見えてきません。
        </p>
      </div>

      <div style={box}>
        <h2>例外2:比率は中程度でも、新設が突出して多い国際リゾート</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>自治体</th>
                <th style={thR}>外国人比率</th>
                <th style={thR}>新設法人(直近12か月)</th>
                <th style={thR}>純増減</th>
                <th style={thR}>人口1,000人あたり新設</th>
              </tr>
            </thead>
            <tbody>
              {RESORT_HIGH_NEW.map((d) => (
                <tr key={d.code}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>
                    <Link prefetch={false} href={`/city/${d.code}`} style={link}>
                      {d.name}
                    </Link>
                    <span style={{ color: "#6b7280", fontWeight: 400 }}>({d.pref})</span>
                  </td>
                  <td style={tdR}>{d.fx.toFixed(2)}%</td>
                  <td style={tdR}>{d.newCount}件</td>
                  <td style={tdR}>+{d.net}件</td>
                  <td style={tdR}>{d.newPer.toFixed(2)}件</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          逆の例外は、北海道<strong>ニセコ町</strong>(比率4.85%・
          人口1,000人あたり新設4.93件)、長野県<strong>白馬村</strong>
          (3.41%・4.90件)、北海道<strong>倶知安町</strong>(3.89%・3.57件)、
          長野県<strong>軽井沢町</strong>(2.05%・3.91件)です。
          いずれも国際的なリゾート地で、新設の多さは全体の中央値の
          約6〜8倍に達します。
        </p>
        <p>
          これらの街では、外国人観光客の滞在や外国人の移住・別荘需要が、
          宿泊・飲食・不動産・サービス業の開業につながっている
          可能性があります。外国人住民の中に、顧客としてだけでなく
          事業の担い手として関わる人が含まれている点が、
          例外1の街との違いを生んでいるのかもしれません。
          ただし、これはデータから読み取れる範囲の推察であり、
          新設法人の業種まではこのデータでは確認できません。
        </p>
      </div>

      <div style={box}>
        <h2>読み解き:「外国人が多い」の中身で、意味が変わる</h2>
        <ul>
          <li>
            <strong>比率は「入口」の数字:</strong>
            外国人比率と新設法人の関係は順位相関0.30と弱めです。
            比率が高い街でも、働き手中心の街では起業は増えず、
            リゾート地では突出して多い。比率そのものより、
            外国人が何をしに来て、地域の産業とどう関わっているかが
            分かれ目になっている可能性があります
          </li>
          <li>
            <strong>起業・移住の検討では産業構成とセットで見る:</strong>
            外国人向けビジネスの立地を考えるなら、外国人比率に加えて、
            観光客数や産業の顔ぶれを確認することが大切です。
            個別の自治体の新設法人の動きは
            <Link prefetch={false} href="/ranking/corporate-growth" style={link}>
              新設法人ランキング
            </Link>
            で、外国人比率は
            <Link prefetch={false} href="/ranking/foreign-population" style={link}>
              外国人比率ランキング
            </Link>
            で確認できます
          </li>
          <li>
            <strong>新設の多さは「住みやすさ」とは別の物差し:</strong>
            法人の新設が多いことは経済活動の一面を示しますが、
            生活のしやすさや行政サービスの厚みとは別の指標です。
            街選びでは、人口の動きや財政など他の指標と
            あわせて見ることが欠かせません
          </li>
        </ul>
      </div>

      <div style={box}>
        <h2>外国人が多い街ほど、会社は生まれるのかの方法と、結果の受け取り方</h2>
        <p>
          外国人比率は令和2年(2020年)国勢調査の外国人人口を総人口で割った値、
          新設法人数は国税庁「法人番号公表サイト」の全件データから、
          法人番号の指定日が直近12か月に入るものを自治体ごとに集計し、
          2020年国勢調査の人口1,000人あたりに換算したものです。
          両データの時点がずれているため、この分析は同時点の因果関係ではなく、
          地域の構造的な傾向を見るためのものです。
          人口3,000人未満の自治体は、新設件数が1件違うだけで
          人口あたりの値が大きく振れるため対象から外しています。
          相関は順位に基づく Spearman の順位相関係数で、
          因果関係を示すものではありません。
          また、法人番号の「新設」は法人番号が指定された件数であり、
          実際の開業時期や、本店移転による増減とは必ずしも一致しません。
          新設法人の業種別内訳はこのデータでは集計していないため、
          リゾート地の新設がどの業種で起きているかは、今後の確認課題です。
        </p>
        <CompareCTA />
      </div>

      <div style={box}>
        <h2>川上村とニセコ町——「外国人が多い」の中身が違う</h2>
        <p>外国人比率が全国1位の川上村(18.99%)は新設法人が2件で純減の一方、ニセコ町・白馬村など国際リゾートは比率3〜5%で新設が中央値の6〜8倍でした。比率5%以上で頭打ちになる帯域の形も含め、農業・製造業の労働力として集まる外国人住民と、観光・投資と結びつく国際化は、同じ比率でも起業との関係が正反対です。</p>
        <p>新設法人数は国税庁<a href="https://www.houjin-bangou.nta.go.jp/pc/index.html" target="_blank" rel="noopener noreferrer" style={link}>「法人番号公表サイト」</a>の全件データから集計した直近12か月の件数で、登記ベースです。事業の実態や雇用数は分からず、本店所在地の移転も新設に含まれ得ます。</p>
        <p>判断してよいのは「外国人比率3〜5%の帯域では新設法人が多い傾向がある」までで、比率を上げれば会社が増えるとは判断できません。次の一手は、候補地の新設法人の業種と、外国人住民の在留資格の構成を確認することです。</p>
      </div>

      <div style={box}>
        <h2>よくある質問：外国人が多い街ほど、会社は生まれるのか</h2>
        {faq.map((f) => (
          <p key={f.q}>
            <strong>Q. {f.q}</strong>
            <br />
            A. {f.a}
          </p>
        ))}
      </div>

      <ArticlePrimarySource
        source="札幌市「第2次札幌市産業振興ビジョン」"
        quote="令和3年（2021年）には札幌市は初めて人口減少に転じ、労働力不足といった課題に加え、不安定な世界情勢など社会経済情勢も大きく変化しています"
        href="https://www.city.sapporo.jp/s383/193027.html"
        reading="新設法人の多さは、自治体の産業振興の重点分野や労働力不足への対応と切り離して読めません。候補地では産業振興ビジョンで重点分野と計画期間を確認し、統計上の新設の多さが自社の事業と接続するかを見てください。外国人比率の高さだけでは、起業環境の良し悪しは決まりません。"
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
