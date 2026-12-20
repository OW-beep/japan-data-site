import Link from "next/link";
import ArticleDataNote from "@/lib/ArticleDataNote";

import ArticleLayout from "@/components/ArticleLayout";
import JsonLd from "@/components/JsonLd";
import CompareCTA from "@/components/CompareCTA";

const PATH = "/articles/birth-rate-income-analysis";

// 合計特殊出生率(厚生労働省「人口動態保健所・市区町村別統計」2018〜2022年の5年計、当サイト収録値)と、
// 納税義務者1人あたり課税対象所得(総務省「市町村税課税状況等の調」令和7年度、2024年中の所得)を、
// 両方のデータがある1,683自治体で掛け合わせた集計(2026-12-08に実データから計算)
const BANDS = [
  { band: "所得が下位4分の1(285万円以下)", n: 420, birth: 1.44 },
  { band: "所得が下位から2番目(285〜310万円)", n: 421, birth: 1.41 },
  { band: "所得が上位から2番目(310〜342万円)", n: 421, birth: 1.38 },
  { band: "所得が上位4分の1(342万円以上)", n: 421, birth: 1.39 },
];

const HIGH_BIRTH_LOW_INCOME = [
  { name: "徳之島町", pref: "鹿児島県", code: "46530", birth: 2.25, income: 301.5 },
  { name: "宜野座村", pref: "沖縄県", code: "47313", birth: 2.2, income: 272.5 },
  { name: "南風原町", pref: "沖縄県", code: "47350", birth: 2.1, income: 313.1 },
];

const LOW_BIRTH_HIGH_INCOME = [
  { name: "豊島区", pref: "東京都", code: "13116", birth: 0.89, income: 536.5 },
  { name: "渋谷区", pref: "東京都", code: "13113", birth: 0.95, income: 1394.3 },
  { name: "浦安市", pref: "千葉県", code: "12227", birth: 1.0, income: 511.5 },
];

const BOTH_HIGH = [
  { name: "菊陽町", pref: "熊本県", code: "43404", birth: 1.78, income: 407.3 },
  { name: "大府市", pref: "愛知県", code: "23223", birth: 1.71, income: 458.6 },
  { name: "長久手市", pref: "愛知県", code: "23238", birth: 1.64, income: 484.6 },
  { name: "流山市", pref: "千葉県", code: "12220", birth: 1.59, income: 452.2 },
];

const faq = [
  {
    q: "所得が高い自治体ほど、出生率は高いのですか？",
    a: "両方のデータがある1,683自治体で比べると、相関係数は-0.18で、所得が高いほど出生率が高いという関係は見られませんでした。所得で4つのグループに分けても、出生率の中央値は1.38〜1.44とほぼ横ばいです。出生率が1.6以上の286自治体は所得の中央値が294.2万円と全体(310.1万円)より低く、逆に出生率が1.0以下の15自治体は502.0万円と高い側に寄っていました。",
  },
  {
    q: "所得も出生率も高い自治体はありますか？",
    a: "あります。課税所得が400万円以上で出生率が1.5以上の自治体は28あり、熊本県菊陽町(出生率1.78・所得407.3万円)、愛知県大府市(1.71・458.6万円)、愛知県長久手市(1.64・484.6万円)、千葉県流山市(1.59・452.2万円)などが代表例です。大都市近郊で子育て世代が流入している都市に目立ちます。",
  },
  {
    q: "出生率と所得の数字は、同じ時期のものですか？",
    a: "いいえ。出生率は厚生労働省の市区町村別統計による2018〜2022年の5年間の合計特殊出生率、課税所得は総務省の令和7年度課税状況(2024年中の所得)です。時期がずれているため、この分析は「同時点の因果関係」ではなく、地域の構造的な傾向を見るためのものです。",
  },
];

function BandChart() {
  const max = 1.6;
  const barX = 330;
  const barMaxW = 260;
  return (
    <svg
      viewBox="0 0 640 230"
      style={{ width: "100%", height: "auto", display: "block" }}
      role="img"
      aria-label="課税所得の4分位ごとの合計特殊出生率の中央値。下位4分の1は1.44、下位から2番目は1.41、上位から2番目は1.38、上位4分の1は1.39で、ほぼ横ばい"
    >
      <text x={320} y={24} textAnchor="middle" fontSize={15} fontWeight={700} fill="#111827">
        課税所得のグループ × 出生率(中央値)
      </text>
      {BANDS.map((r, i) => {
        const y = 48 + i * 44;
        const w = Math.max(6, (r.birth / max) * barMaxW);
        return (
          <g key={r.band}>
            <text x={barX - 10} y={y + 17} textAnchor="end" fontSize={13} fontWeight={600} fill="#111827">
              {r.band}
            </text>
            <rect x={barX} y={y} width={w} height={24} rx={4} fill="#94a3b8" />
            <text x={barX + w + 8} y={y + 17} fontSize={13} fontWeight={700} fill="#111827">
              {r.birth.toFixed(2)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function ExceptionTable({ rows }: { rows: typeof BOTH_HIGH }) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={tbl}>
        <thead>
          <tr>
            <th style={{ ...th, textAlign: "left" }}>自治体</th>
            <th style={thR}>合計特殊出生率</th>
            <th style={thR}>課税所得(万円)</th>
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
              <td style={tdR}>{d.birth.toFixed(2)}</td>
              <td style={tdR}>{d.income.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</td>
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
      title="所得が高い街ほど子どもが生まれるのか｜出生率と課税所得、横ばいだった中央値"
      summary="合計特殊出生率と納税義務者1人あたり課税所得を1,683自治体で掛け合わせると、相関は-0.18。所得で4グループに分けても出生率の中央値は1.38〜1.44とほぼ横ばいで、「所得が高い街ほど出生率が高い」という姿は見えませんでした。出生率が高いのは沖縄・鹿児島の自治体、所得が高く出生率が低いのは東京の区。一方で、所得も出生率も高い街も28ありました。"
      heroLabel="出生率と課税所得の相関(1,683自治体)"
      heroValue="-0.18"
      rankingLink="/ranking/birth-rate"
      path={PATH}
      tags={["population"]}
      publishedAt="2026-12-08"
      dataNote="出生率は厚生労働省「人口動態保健所・市区町村別統計」による合計特殊出生率(2018〜2022年の5年計、当サイト収録値)。課税所得は総務省「市町村税課税状況等の調」令和7年度の納税義務者1人あたり課税対象所得で、2024年中の所得に基づきます。両方のデータがある1,683自治体が対象です。"
      top3={[
        { rank: 1, name: "所得の上位4分の1の自治体の出生率(中央値)", value: "1.39" },
        { rank: 2, name: "所得の下位4分の1の自治体の出生率(中央値)", value: "1.44" },
        { rank: 3, name: "所得400万円以上・出生率1.5以上の自治体", value: "28自治体" },
      ]}
    >
      <ArticleDataNote slug="birth-rate-income-analysis" />
      <div style={box}>
        <h2>結論:所得の高さと出生率は、ほとんど関係していない</h2>
        <p>
          「収入に余裕がある街ほど、子どもが生まれるのではないか」。
          そう考えて、合計特殊出生率と、住民の所得水準を示す
          <strong>納税義務者1人あたり課税対象所得</strong>を、
          両方のデータがある<strong>1,683自治体</strong>で掛け合わせました。
        </p>
        <p>
          結果は、予想とは逆の方向でした。相関係数は<strong>-0.18</strong>と弱く、
          符号はマイナスです。所得が高い自治体ほど出生率が高いどころか、
          全体としてはごく弱い逆向きの傾向しかありません。
          当サイトでは以前、
          <Link prefetch={false} href="/articles/income-population-analysis" style={link}>
            課税所得と人口増減の掛け合わせ(相関0.40)
          </Link>
          で「所得が高い街には人が集まる」傾向を確認していますが、
          「人が集まる」と「子どもが生まれる」は、別の話でした。
        </p>
        <BandChart />
      </div>

      <div style={box}>
        <h2>所得で4グループに分けても、出生率はほぼ横ばい</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>課税所得のグループ</th>
                <th style={thR}>自治体数</th>
                <th style={thR}>出生率の中央値</th>
              </tr>
            </thead>
            <tbody>
              {BANDS.map((d) => (
                <tr key={d.band}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>{d.band}</td>
                  <td style={tdR}>{d.n.toLocaleString()}</td>
                  <td style={tdR}>{d.birth.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          全体の中央値は、所得が310.1万円、出生率が1.40です。
          所得のいちばん低いグループと高いグループで比べても、
          出生率の中央値は1.44と1.39で、差はわずか0.05しかありません。
        </p>
        <p>
          両端を見ると、傾向はもう少しはっきりします。
          出生率が<strong>1.6以上</strong>の286自治体は、所得の中央値が
          <strong>294.2万円</strong>と全体より低く、
          出生率が<strong>1.0以下</strong>の15自治体は、所得の中央値が
          <strong>502.0万円</strong>と高い側に寄っていました。
          東京都の23区は、出生率の中央値1.10・所得の中央値536.5万円、
          沖縄県の41自治体は、出生率の中央値1.83・所得の中央値292.5万円と、
          対照的な2つの地域が、この弱い逆相関の両端を作っています。
          ただし、この2地域を除いて計算しても相関は-0.12と弱いままで、
          「東京と沖縄を除けば所得が高いほど出生率が高い」という姿にもなりませんでした。
        </p>
      </div>

      <div style={box}>
        <h2>例外1:出生率が高いのに、所得は平均前後の街</h2>
        <ExceptionTable rows={HIGH_BIRTH_LOW_INCOME} />
        <p>
          出生率が全国で最も高い鹿児島県<strong>徳之島町</strong>(2.25)の所得は
          301.5万円で、全体の中央値とほぼ同じです。
          沖縄県<strong>宜野座村</strong>(2.20・272.5万円)や
          <strong>南風原町</strong>(2.10・313.1万円)も同じ構図で、
          出生率の高さは、住民の所得の高さでは説明できません。
          沖縄・鹿児島の島しょ部に出生率の高い自治体が集中していることは、
          <Link prefetch={false} href="/articles/birth-rate" style={link}>
            出生率の分析記事
          </Link>
          でも確認しています。家族や地域のつながり、住居費の水準など、
          所得以外の条件が重なっていると考えられます。
        </p>
      </div>

      <div style={box}>
        <h2>例外2:所得が高いのに、出生率が低い街</h2>
        <ExceptionTable rows={LOW_BIRTH_HIGH_INCOME} />
        <p>
          逆の例外は、東京都心に集中します。<strong>豊島区</strong>は
          出生率0.89と1を大きく下回りながら、所得は536.5万円。
          <strong>渋谷区</strong>(0.95・1,394.3万円)も同じです。
          東京以外の例では、千葉県<strong>浦安市</strong>(1.00・511.5万円)があります。
          所得が高くても、住居費の高さや、単身・少人数世帯の多さ、
          結婚・出産の時期の遅さといった都市部特有の条件が重なると、
          出生率は低く出ます。所得は「稼ぐ力」の指標であって、
          「子どもを育てる環境」の指標ではない、ということです。
        </p>
      </div>

      <div style={box}>
        <h2>例外3:所得も出生率も高い街は28ある</h2>
        <ExceptionTable rows={BOTH_HIGH} />
        <p>
          では、両方が高い街はないのかというと、そうではありません。
          所得400万円以上・出生率1.5以上の自治体は<strong>28</strong>あり、
          熊本県<strong>菊陽町</strong>(1.78・407.3万円)、愛知県<strong>大府市</strong>
          (1.71・458.6万円)、<strong>長久手市</strong>(1.64・484.6万円)、
          千葉県<strong>流山市</strong>(1.59・452.2万円)などが代表例です。
          共通するのは、大都市の近郊にあり、働く世代・子育て世代が
          転入してきている都市であることです。
          所得そのものよりも、「仕事のある都市の近くで、家族で
          暮らせる住宅がある」という組み合わせが、両方の数字を
          押し上げている可能性があります。
        </p>
      </div>

      <div style={box}>
        <h2>読み解き:この関係をどう使うか</h2>
        <ul>
          <li>
            <strong>「所得が高い街＝子育てしやすい街」ではない:</strong>
            所得と出生率の相関は-0.18とほぼ無関係です。街選びで
            子育て環境を見たいなら、所得よりも、子どもの割合や
            保育の受け皿、子育て世代の転入といった指標を
            別々に確認するほうが確実です
          </li>
          <li>
            <strong>出生率は「結果」であって「評価」ではない:</strong>
            出生率の高低は、年齢構成や転入・転出、住居費、地域の
            文化など多くの条件の結果として表れる数字です。
            順位は自治体の優劣ではなく、人口構造の立ち位置を
            示す物差しとして読んでください
          </li>
          <li>
            <strong>両方高い街の共通点に注目する:</strong>
            所得も出生率も高い28自治体は、大都市近郊で子育て世代が
            流入している都市に集中します。「所得」単独ではなく、
            仕事へのアクセスと家族向けの住宅供給の組み合わせが
            鍵になっている可能性があります
          </li>
        </ul>
        <p>
          個別の自治体の出生率は
          <Link prefetch={false} href="/ranking/birth-rate" style={link}>
            合計特殊出生率ランキング
          </Link>
          、所得は
          <Link prefetch={false} href="/ranking/taxable-income" style={link}>
            課税所得ランキング
          </Link>
          で確認できます。保育施設との関係は
          <Link prefetch={false} href="/articles/daycare-birthrate-analysis" style={link}>
            保育園の数と出生率の関係
          </Link>
          、婚姻率との関係は
          <Link prefetch={false} href="/articles/marriage-birthrate-analysis" style={link}>
            婚姻率と出生率の関係
          </Link>
          でも分析しています。
        </p>
      </div>

      <div style={box}>
        <h2>所得が高い街ほど子どもが生まれるのかの集計方法と、この数字で言えないこと</h2>
        <p>
          出生率は、厚生労働省「人口動態保健所・市区町村別統計」による
          合計特殊出生率(2018〜2022年の5年計)で、人口の少ない自治体では
          ベイズ推定で補正された値です。課税所得は、総務省
          「市町村税課税状況等の調」令和7年度の、所得割の納税義務者
          1人あたり課税対象所得(2024年中の所得、所得控除前)で、
          住民全員の平均所得ではありません。対象は両方のデータがある
          1,683自治体で、政令指定都市は市全体で1つとして数えています
          (課税所得が市単位でしか公表されないため)。
          2つの指標は時期が異なるため、相関は同時点の因果関係を
          示すものではありません。相関は Pearson 相関で計算しました。
        </p>
        <CompareCTA />
      </div>

      <div style={box}>
        <h2>所得も出生率も高い28自治体——例外が示す条件</h2>
        <p>所得で4グループに分けても出生率の中央値は1.38〜1.44とほぼ横ばいでしたが、所得も出生率も高い街は28あり、その共通点は大都市近郊で子育て世代が流入していることでした。逆に出生率が高いのは沖縄・鹿児島、所得が高く出生率が低いのは東京の区です。例外の28自治体は、所得の高さそのものではなく、子育て世代が住める住宅と通勤圏がそろう条件を示しています(推察)。</p>
        <p>出生率は厚生労働省「人口動態保健所・市区町村別統計」の2018〜2022年5年計、課税所得は総務省<a href="https://www.soumu.go.jp/main_sosiki/jichi_zeisei/czaisei/czaisei_seido/ichiran09_19.html" target="_blank" rel="noopener noreferrer" style={link}>「市町村税課税状況等の調」令和7年度</a>の納税義務者1人あたり課税対象所得です。年のずれがあるため、同じ世帯の所得と出生を結びつけたデータではありません。</p>
        <p>判断してよいのは「所得の高さと出生率はほとんど関係していない」ことまでで、所得の高い街を選べば子育て環境が整うとは判断できません。次の一手は、候補地の保育定員・待機児童と家賃水準を出生率と並べて見ることです。</p>
      </div>

      <div style={box}>
        <h2>所得が高い街ほど子どもが生まれるのかについてよくある質問</h2>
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
