import Link from "next/link";
import ArticleDataNote from "@/lib/ArticleDataNote";

import ArticleLayout from "@/components/ArticleLayout";
import JsonLd from "@/components/JsonLd";
import CompareCTA from "@/components/CompareCTA";

const PATH = "/articles/life-expectancy-vacant-house-analysis";

// 平均寿命(厚生労働省「令和2年市区町村別生命表」、当サイト収録値。男女平均は当サイトで算出)と、
// 空き家率(総務省統計局「令和5年住宅・土地統計調査」の空き家数÷住宅総数、当サイト収録値から算出)を、
// 両方のデータがある1,207自治体で掛け合わせた集計(2026-12-10に実データから計算)。
// 順位相関(Spearman):男女平均 -0.34、男性 -0.38、女性 -0.25。
// 空き家率の母数は、住宅・土地統計調査で市区町村別の住宅数が公表される自治体に限られる。
const BANDS = [
  { band: "下位25%(空き家が少ない街)", n: 301, vac: 9.1, le: 84.85, male: 81.9, female: 87.8 },
  { band: "25〜50%", n: 302, vac: 12.5, le: 84.6, male: 81.6, female: 87.6 },
  { band: "50〜75%", n: 302, vac: 15.8, le: 84.4, male: 81.3, female: 87.4 },
  { band: "上位25%(空き家が多い街)", n: 302, vac: 21.7, le: 84.35, male: 81.2, female: 87.5 },
];

const VACANT_BUT_LONG_LIFE = [
  { name: "軽井沢町", pref: "長野県", code: "20321", vac: 70.4, le: 85.4 },
  { name: "北杜市", pref: "山梨県", code: "19209", vac: 46.1, le: 85.2 },
  { name: "茅野市", pref: "長野県", code: "20214", vac: 41.5, le: 85.5 },
  { name: "庄原市", pref: "広島県", code: "34210", vac: 28.0, le: 85.2 },
  { name: "小諸市", pref: "長野県", code: "20208", vac: 24.3, le: 85.3 },
  { name: "高島市", pref: "滋賀県", code: "25212", vac: 23.1, le: 85.1 },
];

const FEW_VACANT_BUT_SHORTER = [
  { name: "おいらせ町", pref: "青森県", code: "02412", vac: 10.5, le: 82.8 },
  { name: "川崎市 川崎区", pref: "神奈川県", code: "14131", vac: 9.9, le: 82.9 },
  { name: "川口市", pref: "埼玉県", code: "11203", vac: 8.2, le: 83.5 },
  { name: "江戸川区", pref: "東京都", code: "13123", vac: 9.3, le: 83.8 },
];

const faq = [
  {
    q: "空き家が多い街は、寿命が短いのですか？",
    a: "全体の傾向としては、ゆるやかにその向きです。両方のデータがある1,207自治体で比べると、平均寿命(男女平均)と空き家率の順位相関は-0.34でした。空き家率で4グループに分けると、平均寿命の中央値は空き家が少ないグループの84.85歳から、多いグループの84.35歳へ下がっていきます。ただし差は0.5歳ほどで、男女別では男性(-0.38)の方が女性(-0.25)より関係がはっきりしています。「空き家が多い街は短命」と言い切れるほどの強さではありません。",
  },
  {
    q: "空き家率が全国で一番高い軽井沢町は、短命なのですか？",
    a: "いいえ、逆です。長野県軽井沢町の空き家率は70.4%で対象自治体の中で最も高い一方、平均寿命は85.4歳と上位25%に入ります。住宅・土地統計調査の「空き家」には、別荘などの二次的住宅や、賃貸・売却用の住宅も含まれます。軽井沢町のように別荘地では、住む人がいない家が多くても、それは街の衰退ではなく使われ方の違いを映しています。空き家率の高い街のうち、平均寿命も上位25%に入る自治体は、人口1万人以上のものだけで44ありました。",
  },
  {
    q: "なぜ空き家率と寿命に関係が見えるのですか？",
    a: "空き家率は高齢化率と強く結びついています(同じ1,207自治体で順位相関0.66)。高齢化と人口減少が進んだ街では、住む人を失った家が空き家として残りやすく、同時に平均寿命も短めに出やすい、という人口構造の重なりが背景にあると考えられます。空き家そのものが寿命を縮める、という因果を示すデータではありません。実際、空き家率20%未満の自治体だけに絞っても相関は-0.34と変わらず、別荘地のような極端な自治体だけが作る見かけの関係でもありませんでした。",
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
      aria-label="空き家率のグループごとの平均寿命(男女平均)の中央値。空き家が少ないグループは84.85歳、多いグループは84.35歳と、空き家が多いグループほど平均寿命がやや短い"
    >
      <text x={320} y={24} textAnchor="middle" fontSize={15} fontWeight={700} fill="#111827">
        空き家率のグループ × 平均寿命(男女平均)の中央値
      </text>
      {BANDS.map((r, i) => {
        const y = 48 + i * 54;
        const w = Math.max(6, (r.le / max) * barMaxW);
        return (
          <g key={r.band}>
            <text x={barX - 10} y={y + 17} textAnchor="end" fontSize={13} fontWeight={600} fill="#111827">
              空き家率 {r.band}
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
      title="空き家が多い街は短命なのか｜平均寿命と空き家率、軽井沢町が示す「空き家の中身」"
      summary="平均寿命と空き家率を1,207自治体で掛け合わせると、順位相関は-0.34。空き家が多いグループほど寿命はやや短い階段でした。ただし空き家率70.4%で全国最高の軽井沢町は平均寿命85.4歳と上位で、空き家率も寿命も上位25%に入る自治体は44。空き家の「中身」が街ごとに違うことが、数字の読み方を分けていました。"
      heroLabel="平均寿命と空き家率の順位相関(1,207自治体)"
      heroValue="-0.34"
      rankingLink="/ranking/vacant-house"
      path={PATH}
      tags={["medical", "geography"]}
      publishedAt="2026-12-10"
      dataNote="平均寿命は厚生労働省「令和2年市区町村別生命表」(2020年時点)の当サイト収録値で、男女平均は当サイトで算出しました。空き家率は総務省統計局「令和5年住宅・土地統計調査」の空き家数を住宅総数で割った値です。対象は両方のデータがある1,207自治体で、住宅・土地統計調査で市区町村別の住宅数が公表されない小規模な町村は含まれません。なお、ここでの数値は各自治体の立ち位置を知るための目安であり、自治体の優劣を示すものではありません。"
      top3={[
        { rank: 1, name: "平均寿命と空き家率の順位相関(男性は-0.38、女性は-0.25)", value: "-0.34" },
        { rank: 2, name: "空き家率も平均寿命も上位25%に入る自治体(人口1万人以上)", value: "44自治体" },
        { rank: 3, name: "空き家率が全国最高(70.4%)の軽井沢町の平均寿命", value: "85.4歳" },
      ]}
    >
      <ArticleDataNote slug="life-expectancy-vacant-house-analysis" />
      <div style={box}>
        <h2>結論:ゆるやかな逆向きの関係。ただし「空き家=短命」ではない</h2>
        <p>
          空き家が目立つ街は、人の寿命も短いのでしょうか。
          本記事では、厚生労働省「令和2年市区町村別生命表」の
          <strong>平均寿命</strong>と、総務省統計局「令和5年住宅・土地統計調査」から
          計算した<strong>空き家率</strong>を、両方のデータがある
          <strong>1,207自治体</strong>で掛け合わせました。
        </p>
        <p>
          結果は、順位相関で<strong>-0.34</strong>という、
          ゆるやかな負の関係でした。空き家率が高い街ほど、
          平均寿命はやや短い傾向があります。
          当サイトでは以前、
          <Link prefetch={false} href="/articles/vacant-land-price-analysis" style={link}>
            空き家率と地価の掛け合わせ
          </Link>
          で相関-0.48を確認していますが、寿命との関係は
          それより弱く、しかも後述するように例外の顔ぶれが
          大きく異なります。また、同じ平均寿命を使った
          <Link prefetch={false} href="/articles/life-expectancy-income-analysis" style={link}>
            平均寿命と課税所得の掛け合わせ
          </Link>
          、
          <Link prefetch={false} href="/articles/life-expectancy-future-population-analysis" style={link}>
            平均寿命と将来推計人口の掛け合わせ
          </Link>
          もあわせてご覧ください。
        </p>
        <BandChart />
      </div>

      <div style={box}>
        <h2>グループで見ると:空き家が多いほど寿命が下がる、小さな階段</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>空き家率のグループ</th>
                <th style={thR}>自治体数</th>
                <th style={thR}>空き家率の中央値</th>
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
                  <td style={tdR}>{d.vac.toFixed(1)}%</td>
                  <td style={tdR}>{d.le.toFixed(2)}歳</td>
                  <td style={tdR}>{d.male.toFixed(1)}歳</td>
                  <td style={tdR}>{d.female.toFixed(1)}歳</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          空き家率で4つのグループに分けると、平均寿命の中央値は
          84.85歳、84.60歳、84.40歳、84.35歳と、空き家が多い
          グループほど短い階段が見えます。全体の中央値は
          空き家率14.0%、平均寿命84.55歳でした。
          男女別では差の出方が違い、男性の相関は-0.38、
          女性は-0.25。グループ間の差も男性は0.7歳、
          女性は0.3歳ほどで、寿命のばらつきは男性側に
          大きく表れる点は、所得との掛け合わせと同じ構図です。
        </p>
        <p>
          念のため、別荘地のような極端な値が全体を引っ張って
          いないかも確認しました。空き家率20%未満の993自治体
          だけに絞っても、相関は-0.34と変わりません。
          関係そのものは実在します。ただし、それは
          「空き家の多い街は軒並み短命」という意味では
          ありません。次の例外がそれを示しています。
        </p>
      </div>

      <div style={box}>
        <h2>例外1:空き家が多くても、長生きな街が44ある</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>空き家が多く、長生きな街</th>
                <th style={thR}>空き家率</th>
                <th style={thR}>平均寿命(男女平均)</th>
              </tr>
            </thead>
            <tbody>
              {VACANT_BUT_LONG_LIFE.map((d) => (
                <tr key={d.code}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>
                    <Link prefetch={false} href={`/city/${d.code}`} style={link}>
                      {d.name}
                    </Link>
                    <span style={{ color: "#6b7280", fontWeight: 400 }}>({d.pref})</span>
                  </td>
                  <td style={tdR}>{d.vac.toFixed(1)}%</td>
                  <td style={tdR}>{d.le.toFixed(1)}歳</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          空き家率が上位25%、平均寿命も上位25%という自治体は、
          人口1万人以上のものだけで<strong>44</strong>あり、
          その平均寿命の中央値は85.15歳です。
          長野県<strong>軽井沢町</strong>は空き家率70.4%と
          対象自治体で最も高いのに、平均寿命は85.4歳。
          山梨県<strong>北杜市</strong>(46.1%・85.2歳)、
          長野県<strong>茅野市</strong>(41.5%・85.5歳)も同じ顔ぶれです。
        </p>
        <p>
          理由の一端は、「空き家」という言葉の定義にあります。
          住宅・土地統計調査の空き家には、住む人を失った家だけでなく、
          別荘などの二次的住宅、賃貸用・売却用の住宅も含まれます。
          別荘地や観光地では「使われていない家」が多くても、
          それは街の衰退ではなく、住宅ストックの使われ方の
          違いを映しているのです。
        </p>
        <p>
          もっとも、空き家率が極端に高い街がすべて長生きとは
          限りません。空き家率30%以上の37自治体では、平均寿命の
          中央値は84.0歳と全体より低く、栃木県那須町(61.7%・84.0歳)、
          静岡県熱海市(53.4%・83.1歳)、和歌山県白浜町(43.2%・83.3歳)の
          ように、別荘地でありながら寿命は中位以下の街もあります。
          それでも37のうち10は、平均寿命が全体の中央値以上でした。
          空き家率の高さだけでは、その街の寿命は読めません。
        </p>
      </div>

      <div style={box}>
        <h2>例外2:空き家が少なくても、寿命が短めの街</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>自治体</th>
                <th style={thR}>空き家率</th>
                <th style={thR}>平均寿命(男女平均)</th>
              </tr>
            </thead>
            <tbody>
              {FEW_VACANT_BUT_SHORTER.map((d) => (
                <tr key={d.code}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>
                    <Link prefetch={false} href={`/city/${d.code}`} style={link}>
                      {d.name}
                    </Link>
                    <span style={{ color: "#6b7280", fontWeight: 400 }}>({d.pref})</span>
                  </td>
                  <td style={tdR}>{d.vac.toFixed(1)}%</td>
                  <td style={tdR}>{d.le.toFixed(1)}歳</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          逆の例外もあります。空き家率が下位25%なのに平均寿命も
          下位25%という自治体は、人口1万人以上のものだけで
          <strong>26</strong>あります。神奈川県<strong>川崎市川崎区</strong>
          (空き家率9.9%・平均寿命82.9歳)、埼玉県<strong>川口市</strong>
          (8.2%・83.5歳)、東京都<strong>江戸川区</strong>(9.3%・83.8歳)など、
          住宅需要が強く空き家が少ない都市部が目立ちます。
          空き家の少なさは住宅市場の活況を示しても、
          住む人の寿命の長さとは別の話でした。
        </p>
      </div>

      <div style={box}>
        <h2>読み解き:空き家率は「人口構造の影」、寿命とは間接的につながる</h2>
        <ul>
          <li>
            <strong>空き家率は高齢化と強く結びつく:</strong>
            同じ1,207自治体で、空き家率と高齢化率の順位相関は
            0.66ありました。高齢化と人口減少が進んだ街では、
            住む人を失った家が残りやすく、空き家率が上がります。
            平均寿命との-0.34の関係の背景には、この人口構造の
            重なりがあると考えられます(人口構造に基づく読み解きです)
          </li>
          <li>
            <strong>「空き家の中身」で意味が正反対になる:</strong>
            人口流出で生まれた空き家と、別荘・賃貸用として
            存在する空き家は、統計上は同じ「空き家」です。
            前者が多い街と後者が多い街では、空き家率の高い理由が
            まったく違います。移住先を検討するときは、空き家率の
            高さだけでなく、その街の空き家がどちらの顔をしているかを
            あわせて見ることが大切です(<strong>推察</strong>を含む読み解きです)
          </li>
          <li>
            <strong>街選びでは、空き家率と寿命を別々の物差しで:</strong>
            空き家率は「住宅の余り具合と街の人口構造」の物差し、
            平均寿命は「いまの住民の健康水準」の物差しです。
            個別の自治体の値は
            <Link prefetch={false} href="/ranking/life-expectancy" style={link}>
              平均寿命ランキング
            </Link>
            と
            <Link prefetch={false} href="/ranking/vacant-house" style={link}>
              空き家率ランキング
            </Link>
            で確認でき、2つの街を並べるときは比較ツールが使えます
          </li>
        </ul>
      </div>

      <div style={box}>
        <h2>空き家が多い街は短命なのかの集計方法と、この数字で言えないこと</h2>
        <p>
          平均寿命は厚生労働省「令和2年市区町村別生命表」(2020年時点)の
          0歳の平均余命で、小規模自治体にはベイズ推定が使われています。
          空き家率は令和5年住宅・土地統計調査(2023年時点)の
          空き家数を住宅総数で割ったもので、同調査の「空き家」には
          二次的住宅(別荘など)、賃貸用、売却用、その他の住宅が
          含まれます。両調査は時点が3年ほどずれています。
          また、住宅・土地統計調査で市区町村別の住宅数が公表されるのは
          一定規模以上の自治体に限られるため、本記事の対象は
          平均寿命データのある1,887市区町村のうち1,207自治体で、
          小規模な町村は含まれません。空き家率の読み取りは、
          この母数の範囲での話としてご覧ください。
          相関は順位に基づく Spearman の順位相関係数で、
          因果関係を示すものではありません。
        </p>
        <CompareCTA />
      </div>

      <div style={box}>
        <h2>軽井沢町という反例——空き家の「中身」が結論を分ける</h2>
        <p>空き家率70.4%で最も高い軽井沢町は平均寿命85.4歳と上位に入り、空き家率も寿命も上位25%の自治体は人口1万人以上だけで44ありました。これは「空き家が多い街は短命」という単純な読み方への反例です。総務省統計局<a href="https://www.stat.go.jp/data/jyutaku/index.html" target="_blank" rel="noopener noreferrer" style={link}>「令和5年住宅・土地統計調査」</a>の空き家には、別荘などの二次的住宅や賃貸・売却用の住宅が含まれます。別荘地の空き家と、人口減少で残された空き家は、同じ率でも意味が正反対です。</p>
        <p>平均寿命の側も、厚生労働省<a href="https://www.mhlw.go.jp/toukei/saikin/hw/life/ckts20/" target="_blank" rel="noopener noreferrer" style={link}>「令和2年市区町村別生命表」</a>のベイズ推定による推定値です。相関-0.34は「空き家率が高いグループほど寿命がやや短い階段」という集団の傾向を示すもので、個別の自治体の寿命を空き家率から予測する道具ではありません。</p>
        <p>判断してよいのは「空き家率の高さは人口構造の影として読む」ことまでで、空き家率からその街の健康水準を判断することはできません。次の一手は、候補地の空き家の内訳(二次的住宅・賃貸用・その他)を確認することです。内訳が分かれば、同じ空き家率でも読み方が変わります。</p>
      </div>

      <div style={box}>
        <h2>空き家が多い街は短命なのかについてよくある質問</h2>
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
