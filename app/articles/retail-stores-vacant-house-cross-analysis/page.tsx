import Link from "next/link";
import ArticleDataNote from "@/lib/ArticleDataNote";
import ArticleLayout from "@/components/ArticleLayout";
import JsonLd from "@/components/JsonLd";
import { getMunicipalities } from "@/lib/municipalities";

const PATH = "/articles/retail-stores-vacant-house-cross-analysis";
export const metadata = {
  alternates: { canonical: PATH },
  title: "店が多い街ほど空き家も多いのか｜住民あたり小売店数と空き家率、順位相関+0.63の正体",
  description: "住民千人あたり小売店数と空き家率を1,059自治体で掛け合わせると、順位相関は+0.63でした。店が少ない側4分の1では空き家率の中央値10.4%、多い側では19.4%。ただし正体は人口規模と高齢化の重なりで、店が増えたから空き家が増える話ではありません。買い物と住まいを両方見たい人の読み方をまとめます。",
};
const faq = [
  { q: "小売店が多い街は、買い物が便利で住みやすい街ですか？", a: "店の数だけでは決まりません。住民千人あたり小売店数が多い群では空き家率の中央値も19.4%と高めで、買い物の選択肢と住宅の空きは両立します。店までの距離、品ぞろえ、営業時間はこの指標では測れません。" },
  { q: "空き家率が高い街なら、安く住める家が多いのですか？", a: "率に数えられる空き家には別荘などの二次的住宅や賃貸用・売却用も含まれます。空き家バンクの登録件数と成約実績、物件の状態、修繕費を確認しないと、住める家が安いとは言えません。" },
  { q: "なぜ店が多い街ほど空き家率も高いのですか？", a: "人口規模が小さめで高齢化率が高めの自治体では、住民あたりで割ると店数が相対的に多く見え、空き家率も高めになります。別荘地・観光地では来訪者向けの店と二次的住宅が両方を押し上げます。因果ではなく背景の重なりです。" },
];
const box = { background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: "20px 22px", margin: "18px 0", lineHeight: 1.9 } as const;
const link = { color: "#1d4ed8", textDecoration: "underline" } as const;
const tbl = { width: "100%", borderCollapse: "collapse", fontSize: 14 } as const;
const th = { borderBottom: "2px solid #e5e7eb", padding: "8px 6px", textAlign: "left" } as const;
const thR = { ...th, textAlign: "right" } as const;
const td = { borderBottom: "1px solid #f3f4f6", padding: "8px 6px" } as const;
const tdR = { ...td, textAlign: "right" } as const;

function median(v: number[]) {
  const s = [...v].sort((a, b) => a - b);
  return s.length ? s[Math.floor(s.length / 2)] : 0;
}

export default function Page() {
  const rows = getMunicipalities()
    .filter((c) => c.retailStoreCount != null && c.population > 0 && c.vacantHouseCount != null && c.totalHousingCount != null && c.totalHousingCount > 0)
    .map((c) => ({
      ...c,
      retailPer1000: ((c.retailStoreCount ?? 0) / c.population) * 1000,
      vacRate: ((c.vacantHouseCount ?? 0) / (c.totalHousingCount ?? 1)) * 100,
    }))
    .sort((a, b) => a.retailPer1000 - b.retailPer1000);
  const bands = [0, 1, 2, 3].map((i) => {
    const sel = rows.slice(Math.floor((i * rows.length) / 4), Math.floor(((i + 1) * rows.length) / 4));
    return {
      label: ["小売店が少ない側 4分の1", "少ない側から2番目", "多い側から2番目", "小売店が多い側 4分の1"][i],
      n: sel.length,
      retail: median(sel.map((c) => c.retailPer1000)),
      vac: median(sel.map((c) => c.vacRate)),
      vac20: (sel.filter((c) => c.vacRate >= 20).length / sel.length) * 100,
      pop: median(sel.map((c) => c.population)),
    };
  });
  const q4 = rows.slice(Math.floor((3 * rows.length) / 4));
  const exceptions = q4
    .filter((c) => c.population >= 30000)
    .sort((a, b) => a.vacRate - b.vacRate)
    .slice(0, 5);
  return (
    <ArticleLayout
      title="店が多い街ほど空き家も多いのか｜住民あたり小売店数と空き家率、順位相関+0.63の正体"
      summary="住民千人あたり小売店数と空き家率を1,059自治体で掛け合わせると、順位相関は+0.63でした。店が少ない側では空き家率の中央値10.4%、多い側では19.4%。正体は人口規模と高齢化の重なりでした。"
      heroLabel="住民あたり小売店数と空き家率の順位相関(1,059自治体)"
      heroValue="+0.63"
      rankingLink="/ranking/retail-store"
      path={PATH}
      tags={["geography"]}
      publishedAt="2026-12-30"
      dataNote="小売店数は統計センターSSDSE-市区町村（2021年経済センサス）、分母の人口は2020年（令和2年）国勢調査、空き家率は総務省統計局「令和5年住宅・土地統計調査」（2023年）に基づく当サイト収録値です。両方のデータがある1,059自治体が対象で、住宅数が公表されない小規模町村は含まれません。基準年がずれる横断面の相関で、因果関係を示すものではありません。"
      top3={[
        { rank: 1, name: "店が少ない側の空き家率中央値", value: "10.4%" },
        { rank: 2, name: "店が多い側の空き家率中央値", value: "19.4%" },
        { rank: 3, name: "対象自治体", value: "1,059自治体" },
      ]}
    >
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
      <ArticleDataNote slug="retail-stores-vacant-house-cross-analysis" />
      <div style={box}>
        <h2>困りごとへの結論：「店が多い＝住まいの需要も強い」とは限りませんでした</h2>
        <p>移住先や住み替え先を探すとき、「買い物が便利な街」と「空き家が少なく活気のある街」は、なんとなく同じ街を指す気がします。そこで住民千人あたりの小売店数と空き家率を、両方のデータがある<strong>1,059自治体</strong>で掛け合わせました。</p>
        <p>結果は逆向きで、順位相関は<strong>+0.63</strong>。店が少ない側4分の1では空き家率の中央値が<strong>10.4%</strong>、多い側4分の1では<strong>19.4%</strong>と、9.0ポイントの差がありました。買い物の選択肢と住宅の空きは、全国の数字では両立しています。ただし、これは「店が増えたから空き家が増えた」という話ではありません。正体は後半で読み解きます。</p>
      </div>
      <div style={box}>
        <h2>段階ごとに分けると、空き家率はきれいな階段になります</h2>
        <div style={{ overflowX: "auto" }}><table style={tbl}><thead><tr><th style={th}>住民千人あたり小売店数</th><th style={thR}>自治体数</th><th style={thR}>小売店数中央値</th><th style={thR}>空き家率中央値</th><th style={thR}>空き家率20%以上</th><th style={thR}>人口中央値</th></tr></thead>
        <tbody>{bands.map((b) => (<tr key={b.label}><td style={{ ...td, fontWeight: 600 }}>{b.label}</td><td style={tdR}>{b.n.toLocaleString()}</td><td style={tdR}>{b.retail.toFixed(2)}店</td><td style={tdR}>{b.vac.toFixed(1)}%</td><td style={tdR}>{b.vac20.toFixed(1)}%</td><td style={tdR}>{b.pop.toLocaleString()}人</td></tr>))}</tbody></table></div>
        <p style={{ fontSize: 13, color: "#6b7280" }}>※この記事の「中央値」は、値を小さい順に並べたときに真ん中より大きい側の値（上側中央値）です。対象数が偶数の場合は、真ん中2件の平均で出す通常の中央値とわずかに異なることがあります。</p>
        <p>注目したいのは右端の人口中央値です。店が少ない側では約7.9万人、多い側では約3.3万人。つまり「住民あたり店が多い群」は、人口規模が小さめの自治体が多い群でもあります。人口が減ると、店数が同じでも「千人あたり」は機械的に上がります。高齢化率の中央値も、少ない側の26.6%から多い側の37.2%へ上がっていました。</p>
        <p>別荘地・観光地の影響も重なります。空き家率の上位には軽井沢町（70.4%）や那須町（61.7%）、熱海市（53.4%）が並び、来訪者向けの店と二次的住宅が両方の数字を同時に押し上げます。ただし空き家率30%超の自治体を除いても順位相関は+0.61、人口10万人以上だけでも+0.65と、別荘地だけで説明できる関係ではありませんでした。</p>
      </div>
      <div style={box}>
        <h2>例外：店が多めなのに空き家率が低めの街</h2>
        <div style={{ overflowX: "auto" }}><table style={tbl}><thead><tr><th style={th}>自治体</th><th style={thR}>小売店数（店/千人）</th><th style={thR}>空き家率</th><th style={thR}>人口</th></tr></thead>
        <tbody>{exceptions.map((c) => (<tr key={c.code}><td style={{ ...td, fontWeight: 600 }}><Link prefetch={false} href={`/city/${c.code}`} style={link}>{c.name}</Link></td><td style={tdR}>{c.retailPer1000.toFixed(2)}店</td><td style={tdR}>{c.vacRate.toFixed(1)}%</td><td style={tdR}>{c.population.toLocaleString()}人</td></tr>))}</tbody></table></div>
        <p>店が多い側4分の1（9.30店/千人以上）の中で、人口3万人以上かつ空き家率が低い順の5件です。熊本県菊陽町や沖縄県石垣市、東京都台東区のように、買い物の選択肢と住まいの需要が両方立っている街も確かにあります。理由はこのデータだけでは断定できませんが、「店の多さ」と「空き家の少なさ」を両方求めるなら、こうした例外から候補を探すのが近道です。</p>
        <p>逆の例外はほとんどありませんでした。店が少ない側4分の1で人口3万人以上、空き家率20%超の自治体は3件だけです。この非対称性が、この掛け合わせの一番の読みどころだと運営者は考えています。</p>
      </div>
      <div style={box}>
        <h2>次の一手：買い物と住まいを両方見たい人の確認手順</h2>
        <p><strong>判断してよいこと：</strong>住民あたり小売店数を「商圏の中心らしさ・来訪者の多さ」を映す指標として読むことです。買い物環境を保ちながら空き家の選択肢を探す組み合わせは、店が多い側で空き家率20%以上の自治体が46.8%を占めることから、データ上は成立しやすいと言えます。</p>
        <p><strong>判断してはいけないこと：</strong>「店が多い＝自分の家から歩いて買い物できる」「空き家率が高い＝安く住める家が多い」と決めることです。店までの距離と、空き家の中身は別に確認が必要です。</p>
        <p>候補地では、①最寄りスーパーまでの距離と移動手段、②空き家バンクの登録件数と成約実績、③空き家が別荘地型か人口流出型かの見分け、を確認してください。買い物アクセスの読み方は<Link prefetch={false} href="/articles/shopping-access" style={link}>買い物アクセス分析</Link>、空き家の中身は<Link prefetch={false} href="/articles/vacant-house-migration-cross-analysis" style={link}>空き家率と転入超過の掛け合わせ</Link>、率は<Link prefetch={false} href="/ranking/vacant-house" style={link}>空き家率ランキング</Link>で確認できます。</p>
      </div>
      <div style={box}>
        <h2>よくある質問</h2>
        {faq.map((f) => (<div key={f.q}><h3>{f.q}</h3><p>{f.a}</p></div>))}
      </div>
    </ArticleLayout>
  );
}
