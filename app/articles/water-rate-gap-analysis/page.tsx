import Link from "next/link";
import ArticleDataNote from "@/lib/ArticleDataNote";

import ArticleLayout from "@/components/ArticleLayout";
import JsonLd from "@/components/JsonLd";
import CompareCTA from "@/components/CompareCTA";

const PATH = "/articles/water-rate-gap-analysis";

// 日本水道協会『水道料金表』(2025年4月1日現在、家事用・口径13mm・月20㎥・税込)
const FEE_TOP = [
  { rank: 1, name: "夕張市", pref: "北海道", fee: 6966, code: "01209" },
  { rank: 2, name: "羅臼町", pref: "北海道", fee: 6950, code: "01694" },
  { rank: 3, name: "由仁町", pref: "北海道", fee: 6939, code: "01304" },
];
const FEE_AVG = 3402;
const FEE_MIN = { name: "赤穂市", pref: "兵庫県", fee: 869, code: "28212" };

// 都道府県別の平均水道料金(月20㎥)。日本水道協会が2025年4月時点で算出した公表値
const PREF_TOP = [
  { pref: "青森県", fee: 4549 },
  { pref: "北海道", fee: 4495 },
  { pref: "宮城県", fee: 4363 },
  { pref: "山形県", fee: 4296 },
  { pref: "茨城県", fee: 4092 },
];

// 料金上位3自治体と最安の赤穂市を、サイト内データ(国勢調査・財政)と掛け合わせた表
const CROSS = [
  { name: "夕張市(北海道)", fee: 6966, pop: 5610, chg: -23.5, aging: 53.8, fiscal: 0.2, density: 7.4 },
  { name: "羅臼町(北海道)", fee: 6950, pop: 4024, chg: -14.8, aging: 35.0, fiscal: 0.23, density: 10.1 },
  { name: "由仁町(北海道)", fee: 6939, pop: 2731, chg: -10.3, aging: 39.3, fiscal: 0.19, density: 35.0 },
  { name: "赤穂市(兵庫県)", fee: 869, pop: 42701, chg: -7.0, aging: 35.0, fiscal: 0.66, density: 336.6 },
];

export const metadata = {
  alternates: { canonical: PATH },
  title: "水道料金の自治体格差は約8倍｜一番高い夕張市6,966円、安い赤穂市869円はなぜか",
  description:
    "水道料金(月20㎥)は一番高い北海道夕張市が6,966円、安い兵庫県赤穂市が869円と約8倍の差。高い上位3自治体はすべて北海道の小規模自治体で、人口減少・低い人口密度・財政力の弱さが重なっていました。料金の差を生む構造を、人口・財政データと掛け合わせて分析します。",
};

function FeeChart() {
  const rows = [
    { label: "夕張市", fee: 6966, color: "#dc2626" },
    { label: "羅臼町", fee: 6950, color: "#f87171" },
    { label: "由仁町", fee: 6939, color: "#fca5a5" },
    { label: "全国平均", fee: FEE_AVG, color: "#94a3b8" },
    { label: "赤穂市", fee: 869, color: "#2563eb" },
  ];
  const max = 7500;
  const barX = 110;
  const barMaxW = 470;
  return (
    <svg
      viewBox="0 0 640 250"
      style={{ width: "100%", height: "auto", display: "block" }}
      role="img"
      aria-label="水道料金(月20立方メートル)の比較棒グラフ。夕張市6,966円、羅臼町6,950円、由仁町6,939円、全国平均3,402円、赤穂市869円"
    >
      <text x={320} y={24} textAnchor="middle" fontSize={15} fontWeight={700} fill="#111827">
        水道料金の比較(月20㎥・税込)
      </text>
      {rows.map((r, i) => {
        const y = 48 + i * 40;
        const w = Math.max(6, (r.fee / max) * barMaxW);
        return (
          <g key={r.label}>
            <text x={barX - 10} y={y + 17} textAnchor="end" fontSize={14} fontWeight={600} fill="#111827">
              {r.label}
            </text>
            <rect x={barX} y={y} width={w} height={24} rx={4} fill={r.color} />
            <text x={barX + w + 10} y={y + 17} fontSize={14} fontWeight={700} fill="#111827">
              {r.fee.toLocaleString()}円
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function Page() {
  const faq = [
    {
      q: "水道料金はなぜ自治体によって違うのですか？",
      a: "水道事業は原則として市町村が運営し、浄水・送水・管路の維持にかかる費用を料金収入でまかなう独立採算が基本だからです。費用は地形や水源、人口密度で大きく変わります。人口がまばらな地域では長い管路を少ない世帯で支えるため、1世帯あたりの負担が重くなります。料金の差は、水そのものの値段ではなく「運ぶ仕組み」の原価の差です。",
    },
    {
      q: "水道料金が一番高い街と安い街はどこですか？",
      a: "日本水道協会『水道料金表』(2025年4月1日現在、家事用・口径13mm・月20㎥・税込)では、一番高いのは北海道夕張市で6,966円、次いで羅臼町6,950円、由仁町6,939円と北海道の自治体が上位を占めます。一番安いのは兵庫県赤穂市で869円、全国平均は3,402円でした。最高と最安の差は約8.0倍です。",
    },
    {
      q: "水道料金が高い街は、運営が悪いということですか？",
      a: "そうとは言えません。料金は管路の長さや地形、給水人口の規模といった構造条件を強く反映します。夕張市の場合、市内は山間部で高低差があり、ポンプで水を圧送する施設が多く、管路も200キロ以上に及びます(夕張市上下水道課の説明)。人口減少で支える世帯が減るほど、同じ設備でも1世帯あたりの負担は増えます。高い料金は、人口減少下でインフラを維持する難しさの表れと読むのが正確です。",
    },
    {
      q: "自分の街の水道料金はどうやって調べられますか？",
      a: "各自治体・水道事業者の公式サイトに料金表が公表されています。比較するときは、メーター口径(一般家庭は13mmが多い)と1か月の使用量(3人世帯の目安は20㎥)をそろえることが大切です。基本料金に含まれる水量や、下水道使用料が別かどうかでも見かけの金額は変わります。",
    },
  ];

  return (
    <ArticleLayout
      title="水道料金の自治体格差は約8倍｜一番高い夕張市6,966円、安い赤穂市869円はなぜか"
      summary="水道料金(月20㎥)の最高は北海道夕張市6,966円、最安は兵庫県赤穂市869円で、差は約8.0倍でした。上位3自治体はすべて北海道の人口1万人未満の自治体で、人口減少の速さ・人口密度の低さ・財政力指数の低さが重なっています。料金の差は「水の値段」ではなく、管路というインフラを何世帯で支えるかという構造の差でした。"
      heroLabel="水道料金(月20㎥)の最高と最安の差"
      heroValue="約8.0倍"
      rankingLink="/ranking/fiscal-health-composite"
      path={PATH}
      tags={["finance", "population"]}
      publishedAt="2026-11-30"
      dataNote="水道料金は日本水道協会『水道料金表』(2025年4月1日現在、全国1,213団体。家事用・口径13mm・月20㎥・税込)。都道府県別の平均料金は同協会が2025年4月時点で算出した公表値(給水人口5千人以下の簡易水道事業を除く)。人口と高齢化率は令和7年国勢調査、人口増減は2020→2025年の比較、財政力指数は当サイト収録値(地方財政状況調査に基づく)。"
      top3={[
        { rank: 1, name: "水道料金が最も高い自治体 夕張市(北海道)", value: "6,966円" },
        { rank: 2, name: "水道料金が最も安い自治体 赤穂市(兵庫県)", value: "869円" },
        { rank: 3, name: "全国平均(月20㎥)", value: "3,402円" },
      ]}
    >
      <ArticleDataNote slug="water-rate-gap-analysis" />
      <div style={box}>
        <h2>結論:差を生むのは「水の値段」ではなく「管を支える世帯数」</h2>
        <p>
          同じ20㎥の水を使っても、払う料金は住む街で大きく違います。
          日本水道協会の料金表(2025年4月1日現在)で比べると、
          最も高い北海道<strong>夕張市</strong>は<strong>6,966円</strong>、
          最も安い兵庫県<strong>赤穂市</strong>は<strong>869円</strong>。
          差は<strong>約8.0倍</strong>、全国平均は3,402円でした。
        </p>
        <p>
          この差は、水そのものの質や量の差ではありません。水道事業は
          原則として市町村が運営し、浄水場や管路の維持費を料金で
          まかなう仕組みです。つまり料金は「水を届けるインフラの原価」を
          世帯数で割った数字であり、人口が少なく、管路が長い街ほど
          高くなります。本記事では料金ランキングに、当サイトの
          人口・財政データを掛け合わせて、その構造を確かめます。
        </p>
        <FeeChart />
      </div>

      <div style={box}>
        <h2>料金ランキング:上位は北海道、最安は兵庫県赤穂市</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={thR}>順位</th>
                <th style={{ ...th, textAlign: "left" }}>自治体</th>
                <th style={thR}>水道料金(月20㎥)</th>
                <th style={thR}>全国平均との差</th>
              </tr>
            </thead>
            <tbody>
              {FEE_TOP.map((d) => (
                <tr key={d.code}>
                  <td style={tdR}>{d.rank}位</td>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>
                    <Link prefetch={false} href={`/city/${d.code}`} style={link}>
                      {d.name}
                    </Link>
                    <span style={{ color: "#6b7280", fontWeight: 400 }}>({d.pref})</span>
                  </td>
                  <td style={tdR}>{d.fee.toLocaleString()}円</td>
                  <td style={tdR}>約{(d.fee / FEE_AVG).toFixed(2)}倍</td>
                </tr>
              ))}
              <tr>
                <td style={tdR}>最安</td>
                <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>
                  <Link prefetch={false} href={`/city/${FEE_MIN.code}`} style={link}>
                    {FEE_MIN.name}
                  </Link>
                  <span style={{ color: "#6b7280", fontWeight: 400 }}>({FEE_MIN.pref})</span>
                </td>
                <td style={tdR}>{FEE_MIN.fee.toLocaleString()}円</td>
                <td style={tdR}>約{(FEE_MIN.fee / FEE_AVG).toFixed(2)}倍</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          上位3自治体はいずれも6,900円台で、全国平均の約2.05倍です。
          顔ぶれはすべて北海道でした。都道府県別の平均で見ても
          傾向は同じで、平均が最も高いのは青森県(4,549円)、
          次いで北海道(4,495円)、宮城県(4,363円)、山形県(4,296円)と
          北日本が上位を占めます。面積が広く管路の管理費がかさむことや、
          凍結対策の費用が要因とみられています。
        </p>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>都道府県(平均が高い順)</th>
                <th style={thR}>平均水道料金(月20㎥)</th>
              </tr>
            </thead>
            <tbody>
              {PREF_TOP.map((d) => (
                <tr key={d.pref}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>{d.pref}</td>
                  <td style={tdR}>{d.fee.toLocaleString()}円</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          ただし、都道府県平均はあくまで平均です。同じ都道府県の中でも
          自治体ごとに料金は異なります。次に、料金が高い上位3自治体と
          最安の赤穂市を、当サイトの人口・財政データと並べて見ます。
        </p>
      </div>

      <div style={box}>
        <h2>掛け合わせ:高い3自治体に共通する「小さい・減る・まばら」</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>自治体</th>
                <th style={thR}>料金</th>
                <th style={thR}>人口(2025年)</th>
                <th style={thR}>人口増減(2020→2025)</th>
                <th style={thR}>高齢化率</th>
                <th style={thR}>財政力指数</th>
                <th style={thR}>人口密度(人/km²)</th>
              </tr>
            </thead>
            <tbody>
              {CROSS.map((d) => (
                <tr key={d.name}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>{d.name}</td>
                  <td style={tdR}>{d.fee.toLocaleString()}円</td>
                  <td style={tdR}>{d.pop.toLocaleString()}人</td>
                  <td style={tdR}>−{Math.abs(d.chg).toFixed(1)}%</td>
                  <td style={tdR}>{d.aging.toFixed(1)}%</td>
                  <td style={tdR}>{d.fiscal.toFixed(2)}</td>
                  <td style={tdR}>{d.density.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          共通点ははっきりしています。第一に<strong>規模が小さい</strong>。
          上位3自治体の人口は2,731〜5,610人で、最安の赤穂市(42,701人)の
          8分の1以下です。第二に<strong>減るスピードが速い</strong>。
          全国の人口増減が−2.5%だった2020→2025年に、夕張市は−23.5%、
          羅臼町は−14.8%、由仁町は−10.3%と、4〜9倍のペースで減りました。
          第三に<strong>人口密度が低い</strong>。夕張市は1km²あたり7.4人で、
          赤穂市(336.6人)の45分の1です。管路は人口がまばらでも
          集落まで延ばさなければならず、1世帯あたりが負担する
          管路の長さがまったく違います。
        </p>
        <p>
          財政力指数も、上位3自治体は0.19〜0.23と全国平均(0.49)の
          半分以下でした。一般会計からの繰り入れで料金を抑える
          余力も限られます。逆に赤穂市は財政力指数0.66と平均を上回り、
          人口規模も密度も大きい。料金の差は、各自治体の努力不足
          ではなく、人口と地形という条件の差が料金に表れたものと
          読むのが妥当です。
        </p>
      </div>

      <div style={box}>
        <h2>夕張市:最盛期のインフラを、人口5,610人で支える</h2>
        <p>
          1位の
          <Link prefetch={false} href="/city/01209" style={link}>
            夕張市
          </Link>
          は、炭鉱の街として最盛期に約12万人の人口を抱え、
          その規模に合わせて水道網が整備されました。現在の人口は
          5,610人(2025年国勢調査)、高齢化率は53.8%で、
          <Link prefetch={false} href="/articles/aging-top50" style={link}>
            高齢化率の高い自治体
          </Link>
          としても知られます。なぜ料金が高いのかについて、
          夕張市上下水道課は「山間部で高低差があるため、ポンプで
          圧送する施設を多く経由して水を送っている。管路は200キロ
          以上と長く、必然的に料金が高くなる」と説明しています。
        </p>
        <p>
          市は全国唯一の財政再生団体であり、水道管の更新投資にも
          制約があります。ただし老朽化率は全国平均並みで、
          漏水も年40〜50件程度にとどまるといいます。余裕のあった
          時代に更新を進めていたことが、今のネットワークを
          支えています。夕張市の事例が示すのは、
          「最盛期のインフラを、縮んだ人口でどう維持するか」という、
          人口減少が進む多くの自治体に共通する課題です。
          人口の全体像は
          <Link prefetch={false} href="/articles/population-change-2025" style={link}>
            人口増減(2020→2025)の記事
          </Link>
          、自治体の財政の強さは
          <Link prefetch={false} href="/ranking/fiscal-health-composite" style={link}>
            財政健全度ランキング
          </Link>
          でも確認できます。
        </p>
      </div>

      <div style={box}>
        <h2>読み解き:暮らしの費用として水道料金をどう見るか</h2>
        <ul>
          <li>
            <strong>月額の差は、年間では大きな差になる:</strong>
            夕張市と赤穂市の差は月6,097円、年間では約7.3万円です。
            移住や転居の際、家賃や地価と同じく固定費として
            水道料金も比べておく価値があります
          </li>
          <li>
            <strong>「安い=良い」「高い=悪い」ではない:</strong>
            料金は管路の維持費を反映した原価の表れです。安い自治体でも
            老朽化した管路の更新が先送りされていれば、将来の値上げ
            要因になります。料金の水準だけでなく、更新の進み具合を
            見ることが大切です
          </li>
          <li>
            <strong>人口減少は水道から先に効いてくる:</strong>
            水道は「減ると1人あたりの負担が増える」典型的な
            インフラです。当サイトの
            <Link prefetch={false} href="/articles/living-infrastructure-index" style={link}>
              生活インフラ指標の分析
            </Link>
            や
            <Link prefetch={false} href="/articles/finance-population-cross-analysis" style={link}>
              財政力と人口増減の掛け合わせ分析
            </Link>
            とあわせて読むと、人口と公共サービスの持続可能性の
            関係が見えてきます
          </li>
        </ul>
        <p>
          なお、水道料金は自治体ごとに改定されるため、この記事の
          順位は2025年4月1日時点のものです。全国で値上げの動きが
          続いており、最新の料金は各自治体の公式サイトで
          確認してください。
        </p>
      </div>

      <div style={box}>
        <h2>水道料金の自治体格差は約8倍をどう集計したか、限界はどこか</h2>
        <p>
          料金は日本水道協会『水道料金表』(2025年4月1日現在)に
          収録された全国1,213団体について、家事用・口径13mm・
          月20㎥使用時の税込料金を比べたものです。自治体によっては
          広域の水道企業団や都道府県営水道から供給を受ける地域が
          あり、その場合は運営主体の料金が適用されます。また、
          基本料金に含まれる水量(基本水量)の設定は自治体ごとに
          異なるため、使用量が少ない世帯では順位の印象が変わる
          ことがあります。都道府県別の平均は、同協会が2025年4月
          時点で算出した公表値(給水人口5千人以下の簡易水道事業を
          除く)によります。人口・高齢化率は令和7年国勢調査、
          財政力指数は地方財政状況調査に基づく当サイト収録値です。
          料金と人口・財政の関係は相関の観察であり、個別自治体の
          料金設定の理由をすべて説明するものではありません。
        </p>
        <CompareCTA />
      </div>

      <div style={box}>
        <h2>夕張市と赤穂市——料金の差は「管を支える世帯数」</h2>
        <p>最も高い夕張市6,966円と最も安い赤穂市869円の差は約8倍で、高い上位3自治体はすべて北海道の小規模自治体でした。夕張市は最盛期のインフラを人口5,610人で支える構造であり、料金の高さは水の値段ではなく、管路という固定費を何世帯で割るかで決まります。逆に安い自治体では、水源や地形、給水人口の規模が前提を変えます。料金だけを見て自治体の経営の良し悪しを判断することはできません。</p>
        <p>料金は日本水道協会『水道料金表』(2025年4月1日現在、全国1,213団体、家事用・口径13mm・月20㎥・税込)に基づきます。基本水量の設定や下水道使用料の有無で見かけの金額が変わり、広域の水道企業団から供給を受ける地域では運営主体の料金が適用されます。</p>
        <p>判断してよいのは「小規模で人口減少が進む自治体ほど料金が高くなりやすい」までで、料金の安さだけで移住先を決めることはできません。次の一手は、候補地の水道事業者の料金表で口径と使用量をそろえ、下水道使用料と合わせて月額を計算することです。</p>
      </div>

      <div style={box}>
        <h2>よくある質問：水道料金の自治体格差は約8倍</h2>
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
