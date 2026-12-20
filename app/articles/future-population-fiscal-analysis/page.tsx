import Link from "next/link";
import ArticleDataNote from "@/lib/ArticleDataNote";

import ArticleLayout from "@/components/ArticleLayout";
import JsonLd from "@/components/JsonLd";
import CompareCTA from "@/components/CompareCTA";

const PATH = "/articles/future-population-fiscal-analysis";

// 社人研「日本の地域別将来推計人口(令和5年推計)」の2050年指数(2020年=100)と、
// 財政力指数(当サイト収録値)を、両方のデータがある1,705自治体で掛け合わせた集計
const BANDS = [
  { band: "100以上(人口が保たれる・増える)", n: 56, fiscal: 0.87 },
  { band: "80〜100", n: 338, fiscal: 0.79 },
  { band: "60〜80", n: 596, fiscal: 0.53 },
  { band: "60未満(2050年に4割以上減る)", n: 715, fiscal: 0.27 },
];

const KEEP_BUT_THIN = [
  { name: "宜野座村", pref: "沖縄県", code: "47313", idx: 108.1, fiscal: 0.29 },
  { name: "御蔵島村", pref: "東京都", code: "13382", idx: 101.2, fiscal: 0.11 },
];

const RICH_BUT_SHRINK = [
  { name: "泊村", pref: "北海道", code: "01403", idx: 50.1, fiscal: 1.49 },
  { name: "箱根町", pref: "神奈川県", code: "14382", idx: 58.8, fiscal: 1.33 },
  { name: "女川町", pref: "宮城県", code: "04581", idx: 47.6, fiscal: 0.97 },
];

const faq = [
  {
    q: "2050年の人口推計と財政力指数には、どんな関係がありますか？",
    a: "両方のデータがある1,705自治体で比べると、相関係数は0.73と強い関係がありました。2050年も人口が保たれる自治体(指数100以上)は財政力指数の中央値が0.87、逆に2050年に4割以上減る自治体(指数60未満)は0.27でした。将来の人口の見通しと、いまの財政の余裕は、かなり重なって分布しています。",
  },
  {
    q: "人口が減る街は、財政も弱いのですか？",
    a: "全体としてはその傾向が強いものの、例外もあります。北海道泊村(指数50.1・財政力1.49)や神奈川県箱根町(58.8・1.33)のように、人口は大きく減る見通しでも、発電所や観光など特定の税源によって財政力が高い自治体があります。逆に、沖縄県宜野座村(108.1・0.29)のように、人口が保たれるのに財政の土台は薄い自治体もあります。",
  },
  {
    q: "この推計は、将来の人口を保証するものですか？",
    a: "いいえ。国立社会保障・人口問題研究所の推計は、出生・死亡・移動の傾向が大きく変わらないという前提(出生中位・死亡中位)で計算された「見通し」です。移住施策や企業の進出・撤退などで、実際の人口は推計から外れることがあります。",
  },
];

function BandChart() {
  const max = 1.0;
  const barX = 250;
  const barMaxW = 330;
  return (
    <svg
      viewBox="0 0 640 230"
      style={{ width: "100%", height: "auto", display: "block" }}
      role="img"
      aria-label="2050年人口指数の帯域ごとの財政力指数の中央値。100以上は0.87、80から100は0.79、60から80は0.53、60未満は0.27"
    >
      <text x={320} y={24} textAnchor="middle" fontSize={15} fontWeight={700} fill="#111827">
        2050年人口指数の帯域 × 財政力指数(中央値)
      </text>
      {BANDS.map((r, i) => {
        const y = 48 + i * 44;
        const w = Math.max(6, (r.fiscal / max) * barMaxW);
        return (
          <g key={r.band}>
            <text x={barX - 10} y={y + 17} textAnchor="end" fontSize={13} fontWeight={600} fill="#111827">
              {r.band}
            </text>
            <rect x={barX} y={y} width={w} height={24} rx={4} fill={i === 0 ? "#2563eb" : i === 3 ? "#dc2626" : "#94a3b8"} />
            <text x={barX + w + 8} y={y + 17} fontSize={13} fontWeight={700} fill="#111827">
              {r.fiscal.toFixed(2)}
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
      title="2050年も人口が保たれる街は財政にも余裕があるのか｜将来推計と財政力指数、相関0.73と例外"
      summary="社人研の2050年人口推計(2020年=100)と財政力指数を1,705自治体で掛け合わせると、相関は0.73。2050年も人口が保たれる自治体は財政力の中央値が0.87、4割以上減る自治体は0.27でした。ただし例外もあり、人口が減っても発電所や観光の税源で財政が強い街、人口が保たれるのに財政の土台が薄い村もあります。「将来の人口」と「いまの財政」は重なるけれど、同じではありません。"
      heroLabel="2050年人口指数と財政力指数の相関(1,705自治体)"
      heroValue="0.73"
      rankingLink="/ranking/finance"
      path={PATH}
      tags={["finance", "population"]}
      publishedAt="2026-12-04"
      dataNote="将来人口は国立社会保障・人口問題研究所『日本の地域別将来推計人口(令和5(2023)年推計)』(出生中位・死亡中位仮定)。2050年指数は2020年人口を100とした値。財政力指数は地方財政状況調査に基づく当サイト収録値。両方のデータがある1,705自治体が対象で、政令指定都市の区は自治体単位にそろえて除外しています。"
      top3={[
        { rank: 1, name: "2050年人口指数が最も高い 流山市(千葉県)", value: "120.9" },
        { rank: 2, name: "人口が保たれる自治体(指数100以上)の財政力指数の中央値", value: "0.87" },
        { rank: 3, name: "4割以上減る自治体(指数60未満)の財政力指数の中央値", value: "0.27" },
      ]}
    >
      <ArticleDataNote slug="future-population-fiscal-analysis" />
      <div style={box}>
        <h2>結論:将来の人口といまの財政は、強く重なっている</h2>
        <p>
          「この街は将来も人が住み続けるのか」を考えるとき、よく使われるのが
          国立社会保障・人口問題研究所(社人研)の将来推計人口です。
          本記事では、2050年の推計人口を2020年=100とする指数と、
          自治体の財政の余裕を示す<strong>財政力指数</strong>を、
          両方のデータがある<strong>1,705自治体</strong>で掛け合わせました。
        </p>
        <p>
          結果は明快で、相関係数は<strong>0.73</strong>。
          2050年も人口が保たれる自治体は、いま財政にも余裕がある
          傾向が強く、逆に人口が大きく減る見通しの自治体は、
          いまの財政の土台も薄い傾向がありました。
          当サイトでは以前、
          <Link prefetch={false} href="/articles/finance-population-cross-analysis" style={link}>
            財政力指数と「これまでの人口増減(2020→2025年)」
          </Link>
          の掛け合わせ(相関0.63)も分析していますが、
          「これから先の見通し」で見ても、関係はむしろ強く出ました。
        </p>
        <BandChart />
      </div>

      <div style={box}>
        <h2>帯域ごとに見ると:指数100以上は0.87、60未満は0.27</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>2050年人口指数(2020年=100)</th>
                <th style={thR}>自治体数</th>
                <th style={thR}>財政力指数の中央値</th>
              </tr>
            </thead>
            <tbody>
              {BANDS.map((d) => (
                <tr key={d.band}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>{d.band}</td>
                  <td style={tdR}>{d.n.toLocaleString()}</td>
                  <td style={tdR}>{d.fiscal.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          財政力指数は、自治体の標準的な支出に対して、自分の税収などで
          どれだけまかなえるかを示す指標で、1.0を超えると
          国からの地方交付税(普通交付税)を受けない「不交付団体」に
          なります。全体の中央値は0.44です。
        </p>
        <p>
          2050年も人口が保たれる・増える自治体は56しかなく、
          その財政力の中央値は0.87と、全体の約2倍でした。
          一方、2050年に4割以上減る見通しの自治体は715と4割を超え、
          財政力の中央値は0.27にとどまります。
          「人口が減る→税収が細る→行政サービスの維持が難しくなる」
          という心配は、少なくとも現在の分布の上では、
          人口見通しと財政の余裕が重なって現れています。
        </p>
      </div>

      <div style={box}>
        <h2>例外1:人口は保たれるのに、財政の土台が薄い街</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>自治体</th>
                <th style={thR}>2050年人口指数</th>
                <th style={thR}>財政力指数</th>
              </tr>
            </thead>
            <tbody>
              {KEEP_BUT_THIN.map((d) => (
                <tr key={d.code}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>
                    <Link prefetch={false} href={`/city/${d.code}`} style={link}>
                      {d.name}
                    </Link>
                    <span style={{ color: "#6b7280", fontWeight: 400 }}>({d.pref})</span>
                  </td>
                  <td style={tdR}>{d.idx.toFixed(1)}</td>
                  <td style={tdR}>{d.fiscal.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          沖縄県<strong>宜野座村</strong>は、2050年指数が108.1と
          人口が増える見通しなのに、財政力指数は0.29。
          東京都の島しょ部である<strong>御蔵島村</strong>も、
          指数101.2に対して財政力は0.11です。
          若い世代や子育て世代が多く、出生や転入で人口は保たれても、
          産業や税源の厚みがそれに追いついていないケースです。
          人口の見通しが良いことは心強い材料ですが、
          財政の裏付けは別に確認する必要があります。
        </p>
      </div>

      <div style={box}>
        <h2>例外2:人口は減るのに、財政が強い街</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>自治体</th>
                <th style={thR}>2050年人口指数</th>
                <th style={thR}>財政力指数</th>
              </tr>
            </thead>
            <tbody>
              {RICH_BUT_SHRINK.map((d) => (
                <tr key={d.code}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>
                    <Link prefetch={false} href={`/city/${d.code}`} style={link}>
                      {d.name}
                    </Link>
                    <span style={{ color: "#6b7280", fontWeight: 400 }}>({d.pref})</span>
                  </td>
                  <td style={tdR}>{d.idx.toFixed(1)}</td>
                  <td style={tdR}>{d.fiscal.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          逆の例外もあります。北海道<strong>泊村</strong>は
          2050年指数が50.1(人口が半分になる見通し)なのに、
          財政力指数は1.49で全国でも最上位級です。
          原子力発電所に伴う固定資産税などの税源が、
          小さな人口規模に対して大きいためです。
          神奈川県<strong>箱根町</strong>(58.8・1.33)は観光地の
          固定資産税や入湯税などが支え、宮城県<strong>女川町</strong>
          (47.6・0.97)も発電所立地の影響が大きい自治体です。
        </p>
        <p>
          ただし、これらの街の財政の強さは「特定の税源への依存」と
          表裏一体です。人口が減っても当面の財政に余裕があることと、
          長期的にサービスを維持できることは、同じではありません。
          どちらの例外も、「人口」か「財政」のどちらか一方だけでは
          街の将来像は描けないことを示しています。
        </p>
      </div>

      <div style={box}>
        <h2>読み解き:移住や街選びで、この関係をどう使うか</h2>
        <ul>
          <li>
            <strong>2つの指標は「別々に」見る:</strong>
            相関が0.73と強くても、例外は両方向にあります。
            移住先を検討するなら、2050年指数(将来の人の残り方)と
            財政力指数(いまの行政の土台)を、それぞれ個別に
            確認するのが確実です
          </li>
          <li>
            <strong>財政力が高い理由にも目を向ける:</strong>
            発電所や観光など特定の税源に支えられた財政力は、
            その税源の将来に左右されます。数字の高さだけでなく、
            何が税収を生んでいるかまで見ると、見通しの
            確からしさが変わります
          </li>
          <li>
            <strong>推計は「確定した未来」ではない:</strong>
            社人研の推計は、出生・死亡・移動の傾向が大きく
            変わらない前提の計算です。企業の進出、大学の新設、
            移住施策の成否で、実際の人口は推計から外れます。
            推計は「何もしなければこうなる」という基準線として
            使うのが適切です
          </li>
        </ul>
        <p>
          個別の自治体の将来推計は
          <Link prefetch={false} href="/ranking/population" style={link}>
            人口ランキング
          </Link>
          や各自治体ページで、財政力は
          <Link prefetch={false} href="/ranking/finance" style={link}>
            財政力指数ランキング
          </Link>
          で確認できます。
        </p>
      </div>

      <div style={box}>
        <h2>2050年も人口が保たれる街は、いま財政に余裕がある街なのかの方法と、結果の受け取り方</h2>
        <p>
          将来人口は、国立社会保障・人口問題研究所
          『日本の地域別将来推計人口(令和5(2023)年推計)』
          (出生中位・死亡中位の仮定)から、2050年の推計人口を
          2020年人口で割って指数化しました。財政力指数は、
          地方財政状況調査に基づく当サイトの収録値です。
          対象は両方のデータがある1,705自治体で、
          政令指定都市の区は市単位にそろえるため除外しています
          (東京23区はそれぞれ独立した自治体として含みます)。
          相関は順位ではなく値そのものの Pearson 相関で、
          因果関係を示すものではありません。財政力指数は
          3か年平均で公表される自治体もあり、単年度の変動とは
          意味が異なる点にも注意してください。
        </p>
        <CompareCTA />
      </div>

      <div style={box}>
        <h2>発電所・観光の税源という例外——人口と財政は重なるが同じではない</h2>
        <p>相関0.73と強い関係でも、人口が減っても発電所や観光の税源で財政が強い街、人口が保たれるのに財政の土台が薄い村が存在します。前者は立地税源が人口減少を補い、後者は人口がいても自前の税収が細い構造です。財政力指数は過去の決算の姿であり、将来人口は仮定に基づく推計です。2つの時間軸の違う数字を重ねている点が、この分析の限界です。</p>
        <p>将来推計の前提は国立社会保障・人口問題研究所<a href="https://www.ipss.go.jp/pp-shicyoson/j/shicyoson23/t-page.asp" target="_blank" rel="noopener noreferrer" style={link}>「日本の地域別将来推計人口(令和5年推計)」</a>、財政力指数は総務省<a href="https://www.soumu.go.jp/iken/jokyo_chousa_shiryo.html" target="_blank" rel="noopener noreferrer" style={link}>「地方財政状況調査」</a>に基づく収録値です。対象1,705自治体では政令指定都市の区を自治体単位にそろえて除外しています。</p>
        <p>判断してよいのは「将来人口が保たれる街は、いまの財政も強い傾向がある」までで、どちらか一方から他方を保証することはできません。次の一手は、候補地の直近決算(財政力指数の推移)と人口実績の推移を並べて見ることです。</p>
      </div>

      <div style={box}>
        <h2>2050年も人口が保たれる街は、いま財政に余裕がある街なのかについてよくある質問</h2>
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
