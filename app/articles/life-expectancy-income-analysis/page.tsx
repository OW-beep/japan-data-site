import Link from "next/link";
import ArticleDataNote from "@/lib/ArticleDataNote";

import ArticleLayout from "@/components/ArticleLayout";
import JsonLd from "@/components/JsonLd";
import CompareCTA from "@/components/CompareCTA";

const PATH = "/articles/life-expectancy-income-analysis";

// 平均寿命(厚生労働省「令和2年市区町村別生命表」、当サイト収録値。男女平均は当サイトで算出)と、
// 納税義務者1人あたり課税対象所得(総務省「市町村税課税状況等の調」令和7年度、当サイト収録値)を、
// 両方のデータがある1,712自治体で掛け合わせた集計(2026-12-09に実データから計算)。
// 政令指定都市は課税データが市全体の集計しかなく、平均寿命側の単位(区・市全体)と
// 対応付けられないため対象外。東京23区は区単位で両データがあるため含む。
// 対象は両方のデータがある1,712自治体。順位相関(Spearman):男女平均 0.26、男性 0.34、女性 0.10、男女差×所得 -0.39。
const QUARTILES = [
  { band: "下位25%", n: 428, income: 273, male: 81.0, female: 87.5, gap: 6.5 },
  { band: "25〜50%", n: 428, income: 296, male: 81.3, female: 87.5, gap: 6.2 },
  { band: "50〜75%", n: 428, income: 322, male: 81.4, female: 87.5, gap: 6.1 },
  { band: "上位25%", n: 428, income: 372, male: 81.7, female: 87.6, gap: 5.9 },
];

const LOW_INCOME_LONG_LIFE = [
  { name: "甲佐町", pref: "熊本県", code: "43444", income: 264, male: 82.4, female: 88.5 },
  { name: "奥出雲町", pref: "島根県", code: "32343", income: 265, male: 82.3, female: 88.6 },
  { name: "飯山市", pref: "長野県", code: "20213", income: 281, male: 82.2, female: 88.4 },
  { name: "矢掛町", pref: "岡山県", code: "33461", income: 279, male: 81.9, female: 88.6 },
  { name: "安芸高田市", pref: "広島県", code: "34214", income: 281, male: 81.8, female: 88.6 },
  { name: "庄原市", pref: "広島県", code: "34210", income: 280, male: 81.7, female: 88.6 },
  { name: "杵築市", pref: "大分県", code: "44210", income: 270, male: 82.3, female: 88.0 },
  { name: "豊後大野市", pref: "大分県", code: "44212", income: 274, male: 82.3, female: 88.0 },
];

const HIGH_INCOME_SHORTER_LIFE = [
  { name: "六ヶ所村", pref: "青森県", code: "02411", income: 358, male: 78.3, female: 85.9 },
  { name: "熱海市", pref: "静岡県", code: "22205", income: 379, male: 80.3, female: 85.9 },
  { name: "神栖市", pref: "茨城県", code: "08232", income: 360, male: 79.9, female: 86.5 },
  { name: "猿払村", pref: "北海道", code: "01511", income: 752, male: 80.7, female: 87.0 },
];

const faq = [
  {
    q: "所得が高い街ほど、長生きなのですか？",
    a: "両方のデータがある1,712自治体で比べると、関係の強さは男女で大きく違いました。男性の平均寿命と納税義務者1人あたり課税所得の順位相関は0.34で、所得の上位25%の自治体では男性の平均寿命の中央値が81.7歳、下位25%では81.0歳でした。一方、女性は順位相関0.10と弱く、所得のグループが変わっても中央値は87.5〜87.6歳とほぼ動きません。「所得と長生き」の関係は、主に男性側に表れる関係でした。",
  },
  {
    q: "所得が高くないのに長生きな街はありますか？",
    a: "あります。所得が下位25%(1人あたり約234〜285万円)でありながら平均寿命(男女平均)が上位25%に入る自治体は、人口1万人以上のものだけで29あります。熊本県甲佐町(所得264万円・男性82.4歳・女性88.5歳)、島根県奥出雲町(265万円・82.3歳・88.6歳)、長野県飯山市(281万円・82.2歳・88.4歳)など、地方の市町村が並びます。所得の水準だけでは、その街の寿命は決まらないことが分かります。",
  },
  {
    q: "所得が高いのに平均寿命が短めの街はありますか？",
    a: "あります。所得が上位25%でありながら平均寿命が下位25%の自治体は、人口5,000人以上のものだけで46あり、青森県六ヶ所村(所得358万円・男性78.3歳・女性85.9歳)、静岡県熱海市(379万円・80.3歳・85.9歳)、茨城県神栖市(360万円・79.9歳・86.5歳)などが該当します。北海道猿払村は所得752万円で全国8位ですが、男性の平均寿命は80.7歳と全国の参考値(81.5歳)を下回ります。発電所や工場など特定の産業が所得を押し上げる街では、所得の高さがそのまま寿命の長さにはつながっていません。",
  },
];

function QuartileChart() {
  const max = 90;
  const barX = 170;
  const barMaxW = 300;
  const rows: { label: string; male: number; female: number }[] = QUARTILES.map((q) => ({
    label: `所得 ${q.band}`,
    male: q.male,
    female: q.female,
  }));
  return (
    <svg
      viewBox="0 0 640 300"
      style={{ width: "100%", height: "auto", display: "block" }}
      role="img"
      aria-label="所得の4グループごとの平均寿命の中央値。男性は下位25%で81.0歳、上位25%で81.7歳と所得が高いグループほど長い。女性は87.5歳から87.6歳と、グループが変わってもほぼ横ばい"
    >
      <text x={320} y={24} textAnchor="middle" fontSize={15} fontWeight={700} fill="#111827">
        所得グループ × 平均寿命の中央値(男性・女性)
      </text>
      {rows.map((r, i) => {
        const y = 48 + i * 62;
        const wm = Math.max(6, (r.male / max) * barMaxW);
        const wf = Math.max(6, (r.female / max) * barMaxW);
        return (
          <g key={r.label}>
            <text x={barX - 10} y={y + 16} textAnchor="end" fontSize={13} fontWeight={600} fill="#111827">
              {r.label}
            </text>
            <rect x={barX} y={y} width={wm} height={18} rx={4} fill="#2563eb" />
            <text x={barX + wm + 8} y={y + 14} fontSize={12} fontWeight={700} fill="#111827">
              男性 {r.male.toFixed(1)}歳
            </text>
            <rect x={barX} y={y + 24} width={wf} height={18} rx={4} fill="#e11d48" />
            <text x={barX + wf + 8} y={y + 38} fontSize={12} fontWeight={700} fill="#111827">
              女性 {r.female.toFixed(1)}歳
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
      title="所得と長生きの関係は男女で違う｜平均寿命と課税所得、男性0.34・女性0.10"
      summary="平均寿命と納税義務者1人あたり課税所得を1,712自治体で掛け合わせると、関係は男女でまったく違いました。男性は順位相関0.34で、所得上位25%の街は下位25%より中央値で0.7歳長い一方、女性は相関0.10で中央値は87.5〜87.6歳とほぼ横ばい。所得が下位でも長生きな街は人口1万人以上のものだけで29、所得752万円の猿払村は男性の寿命が全国の参考値を下回るなど、例外にも顔ぶれがあります。「お金と寿命」の関係は、男性の寿命のばらつきに表れていました。"
      heroLabel="平均寿命と課税所得の順位相関(男性、1,712自治体)"
      heroValue="0.34"
      rankingLink="/ranking/life-expectancy"
      path={PATH}
      tags={["medical", "labor"]}
      publishedAt="2026-12-09"
      dataNote="平均寿命は厚生労働省「令和2年市区町村別生命表」(2020年時点)の当サイト収録値で、男女平均は当サイトで算出しました。課税所得は総務省「市町村税課税状況等の調」令和7年度の納税義務者1人あたり課税対象所得(令和6年中の所得に基づく)です。政令指定都市は課税データが市全体の集計しかなく平均寿命の単位と対応付けられないため対象外で、両方のデータがある1,712自治体を対象にしています。なお、ここでの数値は各自治体の立ち位置を知るための目安であり、自治体の優劣を示すものではありません。"
      top3={[
        { rank: 1, name: "男性の平均寿命と所得の順位相関(女性は0.10)", value: "0.34" },
        { rank: 2, name: "所得下位25%なのに平均寿命が上位25%の自治体(人口1万人以上)", value: "29自治体" },
        { rank: 3, name: "所得の男女差への表れ方:所得上位の街ほど寿命の男女差は小さい(相関)", value: "-0.39" },
      ]}
    >
      <ArticleDataNote slug="life-expectancy-income-analysis" />
      <div style={box}>
        <h2>結論:「所得と長生き」の関係は、主に男性の側に表れる</h2>
        <p>
          お金に余裕のある街の人ほど、長生きする——そんなイメージは、
          データの上ではどこまで本当でしょうか。本記事では、
          厚生労働省「令和2年市区町村別生命表」の<strong>平均寿命</strong>と、
          令和7年度の<strong>納税義務者1人あたり課税所得</strong>を、
          両方のデータがある<strong>1,712自治体</strong>で掛け合わせました。
        </p>
        <p>
          結果は、男女で大きく違う姿になりました。平均寿命(男女平均)と
          所得の順位相関は0.26ですが、男女別に見ると
          <strong>男性は0.34、女性は0.10</strong>です。
          所得の高い街ほど男性は長生きする傾向がはっきりある一方、
          女性の平均寿命は所得の水準とほとんど連動していません。
          当サイトでは以前、
          <Link prefetch={false} href="/articles/birth-rate-income-analysis" style={link}>
            出生率と課税所得の掛け合わせ
          </Link>
          で「所得が高い街ほど子どもが生まれるわけではない」ことも
          確認していますが、寿命についても「お金で決まる」ほど
          単純ではありませんでした。
        </p>
        <QuartileChart />
      </div>

      <div style={box}>
        <h2>グループで見ると:男性は階段、女性はほぼ横ばい</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>所得グループ</th>
                <th style={thR}>自治体数</th>
                <th style={thR}>所得の中央値(1人あたり)</th>
                <th style={thR}>平均寿命の中央値(男性)</th>
                <th style={thR}>平均寿命の中央値(女性)</th>
                <th style={thR}>寿命の男女差の中央値</th>
              </tr>
            </thead>
            <tbody>
              {QUARTILES.map((d) => (
                <tr key={d.band}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>所得 {d.band}</td>
                  <td style={tdR}>{d.n.toLocaleString()}</td>
                  <td style={tdR}>{d.income}万円</td>
                  <td style={tdR}>{d.male.toFixed(1)}歳</td>
                  <td style={tdR}>{d.female.toFixed(1)}歳</td>
                  <td style={tdR}>{d.gap.toFixed(1)}歳</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          所得のグループを4つに分けて中央値を比べると、男性は
          下位25%の81.0歳から上位25%の81.7歳まで、所得が高いグループほど
          長いという階段が見えます。差は0.7歳です。
          一方、女性は87.5歳、87.5歳、87.5歳、87.6歳と、
          グループが変わってもほとんど動きません。
        </p>
        <p>
          この非対称さは、寿命の「男女差」にも表れます。
          所得が下位の街では男女差の中央値が6.5歳、上位の街では5.9歳と、
          所得が高い街ほど男女差が小さい(順位相関-0.39)。
          女性の寿命が所得とほぼ無関係で、男性の寿命だけが
          所得とともに伸びるため、差が縮まる構図です。
          なお、所得が全国1位の東京都<strong>港区</strong>
          (1人あたり1,810万円)は男性82.8歳・女性88.1歳と、
          男女とも全国の参考値(男性81.5歳・女性87.6歳)を上回ります。
          ただし次に見るように、所得の上位でも寿命が短めの街は
          決して少なくありません。
        </p>
      </div>

      <div style={box}>
        <h2>例外1:所得は下位でも、長生きな街が29ある</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>自治体</th>
                <th style={thR}>所得(1人あたり)</th>
                <th style={thR}>平均寿命(男性)</th>
                <th style={thR}>平均寿命(女性)</th>
              </tr>
            </thead>
            <tbody>
              {LOW_INCOME_LONG_LIFE.map((d) => (
                <tr key={d.code}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>
                    <Link prefetch={false} href={`/city/${d.code}`} style={link}>
                      {d.name}
                    </Link>
                    <span style={{ color: "#6b7280", fontWeight: 400 }}>({d.pref})</span>
                  </td>
                  <td style={tdR}>{d.income}万円</td>
                  <td style={tdR}>{d.male.toFixed(1)}歳</td>
                  <td style={tdR}>{d.female.toFixed(1)}歳</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          所得が下位25%(1人あたり約285万円以下)でありながら、
          平均寿命(男女平均)が上位25%に入る自治体は、
          人口1万人以上のものだけで<strong>29</strong>ありました。
          熊本県<strong>甲佐町</strong>(所得264万円・男性82.4歳・女性88.5歳)、
          島根県<strong>奥出雲町</strong>(265万円・82.3歳・88.6歳)、
          長野県<strong>飯山市</strong>(281万円・82.2歳・88.4歳)など、
          地方の市町村が並びます。長野県の自治体が目立つのは、
          平均寿命そのものの上位に長野県が多いことと重なります。
        </p>
        <p>
          これらの街に共通する要因をこのデータだけで特定することは
          できません。食生活や働き方、地域のつながりなど、
          所得以外の要素が寿命を支えている可能性はありますが、
          それは本記事のデータからは言えない<strong>推察</strong>の
          領域です。確実に言えるのは、「所得の水準だけでは、
          その街の寿命は決まらない」ということまでです。
        </p>
      </div>

      <div style={box}>
        <h2>例外2:所得は上位でも、寿命が短めの街が46ある</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>自治体</th>
                <th style={thR}>所得(1人あたり)</th>
                <th style={thR}>平均寿命(男性)</th>
                <th style={thR}>平均寿命(女性)</th>
              </tr>
            </thead>
            <tbody>
              {HIGH_INCOME_SHORTER_LIFE.map((d) => (
                <tr key={d.code}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>
                    <Link prefetch={false} href={`/city/${d.code}`} style={link}>
                      {d.name}
                    </Link>
                    <span style={{ color: "#6b7280", fontWeight: 400 }}>({d.pref})</span>
                  </td>
                  <td style={tdR}>{d.income}万円</td>
                  <td style={tdR}>{d.male.toFixed(1)}歳</td>
                  <td style={tdR}>{d.female.toFixed(1)}歳</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          逆の例外も同じくらいあります。所得が上位25%でありながら
          平均寿命(男女平均)が下位25%の自治体は、
          人口5,000人以上のものだけで<strong>46</strong>あります。
          青森県<strong>六ヶ所村</strong>(所得358万円・男性78.3歳)、
          静岡県<strong>熱海市</strong>(379万円・80.3歳)、
          茨城県<strong>神栖市</strong>(360万円・79.9歳)のように、
          男性の平均寿命が短めに出る街が目立ちます。
          北海道<strong>猿払村</strong>は所得752万円で全国8位・村では
          1位ですが、男性の平均寿命は80.7歳と全国の参考値(81.5歳)を
          下回ります。
        </p>
        <p>
          発電所や大規模工場、漁業など、特定の産業が所得を
          押し上げている街では、所得の高さは「住民全体の暮らしの
          余裕」とは限りません。所得という数字が、その街で
          働く人の構成に引っ張られている可能性があることは、
          所得のデータを読むときの注意点です
          (産業と寿命の関係そのものは、このデータでは確認できない
          <strong>推察</strong>です)。
        </p>
      </div>

      <div style={box}>
        <h2>読み解き:寿命のばらつきは、男性の側に大きい</h2>
        <ul>
          <li>
            <strong>女性の寿命は、所得とほぼ無関係に高い:</strong>
            女性の平均寿命は所得の下位グループでも中央値87.5歳と、
            全国的に高い水準でそろっています。街による差が
            小さいこと自体が、日本の女性の寿命の特徴です
          </li>
          <li>
            <strong>男性の寿命は、街の経済環境とゆるやかに連動する:</strong>
            順位相関0.34は「強い」とは言えない水準ですが、
            グループ間の階段は一貫しています。働き方や産業構成など、
            男性の生活環境に関わる要素が街ごとに違うことが、
            背景にある可能性があります
          </li>
          <li>
            <strong>街選びでは、所得と寿命を別々の物差しで見る:</strong>
            所得が高い街が長生きとは限らず、所得が低くても
            長生きな街は29あります。個別の自治体の平均寿命は
            <Link prefetch={false} href="/ranking/life-expectancy" style={link}>
              平均寿命ランキング
            </Link>
            で、所得は
            <Link prefetch={false} href="/ranking/taxable-income" style={link}>
              課税所得ランキング
            </Link>
            で確認できます。2つの街を並べて比べたいときは
            比較ツールも使えます
          </li>
        </ul>
      </div>

      <div style={box}>
        <h2>所得が高い街ほど長生きなのかをどう集計したか、限界はどこか</h2>
        <p>
          平均寿命は厚生労働省「令和2年市区町村別生命表」(2020年時点)の
          0歳の平均余命で、小規模自治体にはベイズ推定が使われています。
          課税所得は令和7年度の課税状況(令和6年中の所得に基づく)で、
          両データには約5年の時点差があります。同時点の因果関係ではなく、
          地域の構造的な傾向を見るための分析としてお読みください。
          政令指定都市は課税データが市全体の集計しかなく、
          平均寿命側の単位(区・市全体)と対応付けられないため、
          対象から外しています
          (東京23区は区単位で課税データがあるため含みます)。
          相関は順位に基づく Spearman の順位相関係数で、
          因果関係を示すものではありません。また課税所得は
          納税義務者1人あたりの平均で、住民全員の所得水準や
          世帯の暮らし向きをそのまま表すものではありません。
        </p>
        <CompareCTA />
      </div>

      <div style={box}>
        <h2>猿払村と、所得下位でも長生きな29自治体</h2>
        <p>課税所得752万円の猿払村は男性の平均寿命が全国の参考値を下回り、逆に所得が下位でも長生きな街は人口1万人以上だけで29、所得が上位でも寿命が短めの街は46ありました。関係が男性の順位相関0.34、女性0.10と男女で違うことも含め、「所得が高い街ほど長生き」は男性の寿命のばらつきに表れる傾向であって、女性にはほぼ当てはまりません。漁業など所得の高い一次産業の村では、所得の水準と生活習慣・医療アクセスが別々に動く可能性があります(推察)。</p>
        <p>課税所得の定義は総務省<a href="https://www.soumu.go.jp/main_sosiki/jichi_zeisei/czaisei/czaisei_seido/ichiran09_19.html" target="_blank" rel="noopener noreferrer" style={link}>「市町村税課税状況等の調」</a>で確認できます。納税義務者1人あたりの課税対象所得で、世帯収入や生活費ではありません。平均寿命は厚生労働省<a href="https://www.mhlw.go.jp/toukei/saikin/hw/life/ckts20/" target="_blank" rel="noopener noreferrer" style={link}>「令和2年市区町村別生命表」</a>の推定値です。</p>
        <p>判断してよいのは「所得と男性の寿命には弱い重なりがある」までで、個人の寿命や街の健康水準を所得から判断することはできません。次の一手は、候補地を見る際に男女別の平均寿命と、健診・医療・介護の体制を分けて確認することです。</p>
      </div>

      <div style={box}>
        <h2>よくある質問：所得が高い街ほど長生きなのか</h2>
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
