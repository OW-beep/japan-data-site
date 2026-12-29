import Link from "next/link";
import ArticleDataNote from "@/lib/ArticleDataNote";
import ArticleLayout from "@/components/ArticleLayout";
import JsonLd from "@/components/JsonLd";
import { getMunicipalities } from "@/lib/municipalities";

const PATH = "/articles/education-expense-migration-cross-analysis";
export const metadata = {
  alternates: { canonical: PATH },
  title: "教育費が多い街ほど子育て世帯は集まるのか｜子ども1人あたり教育費と転入超過、順位相関-0.46の読み方",
  description: "子ども1人あたりの教育費と人口の転入超過率を1,740自治体で掛け合わせると、順位相関は-0.46でした。教育費が多い側ほど転入はむしろ少なく、決め手は手厚さそのものより「子どもが少ない街ほど1人あたりが大きく見える」分母の構造でした。子育て世帯の引っ越し判断に使える読み方をまとめます。",
};
const faq = [
  { q: "子ども1人あたり教育費が多い街は、子育て支援が手厚いのですか？", a: "一概には言えません。教育費には学校施設の維持など人数によらずかかる費用が含まれ、子どもの数が少ない自治体ほど1人あたりが大きく計算されます。手厚さを見るなら、保育料・医療費助成・給食費など世帯に直接届く制度を個別に確認してください。" },
  { q: "教育費が多いのに転入が少ないのはなぜですか？", a: "1,740自治体の順位相関は-0.46で、教育費が多い側は人口規模が小さく子ども割合も低い自治体が中心でした。転入の多さは雇用や住宅供給、通勤圏といった条件に左右され、教育費の1人あたり額とは別の話です。" },
  { q: "子育て世帯の引っ越し先では何を見ればよいですか？", a: "教育費の順位ではなく、保育の入りやすさ、通学区域の児童数と学級数、医療費助成の対象年齢、住宅費と通勤時間を確認してください。当サイトの子育てガイドとあわせてご覧ください。" },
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
    .filter((c) => c.educationExpense != null && c.childPopulation > 0 && c.inMigrants != null && c.outMigrants != null && c.population > 0)
    .map((c) => ({
      ...c,
      perChild: (c.educationExpense ?? 0) / c.childPopulation,
      netRate: (((c.inMigrants ?? 0) - (c.outMigrants ?? 0)) / c.population) * 100,
      childShare: (c.childPopulation / c.population) * 100,
    }))
    .sort((a, b) => a.perChild - b.perChild);
  const bands = [0, 1, 2, 3].map((i) => {
    const sel = rows.slice(Math.floor((i * rows.length) / 4), Math.floor(((i + 1) * rows.length) / 4));
    return {
      label: ["教育費が少ない側 4分の1", "少ない側から2番目", "多い側から2番目", "教育費が多い側 4分の1"][i],
      n: sel.length,
      perChild: median(sel.map((c) => c.perChild)),
      net: median(sel.map((c) => c.netRate)),
      pop: median(sel.map((c) => c.population)),
      childShare: median(sel.map((c) => c.childShare)),
      plusShare: (sel.filter((c) => c.netRate > 0).length / sel.length) * 100,
    };
  });
  // 「多い側4分の1」に入る境目(約924千円)。多い側4分の1の中央値(約1,294千円)を
  // 境目にすると人口5万人以上・転入超過の該当が0件になるため、本文の定義に合わせる。
  const topQuarterThreshold = rows[Math.floor((3 * rows.length) / 4)]?.perChild ?? Infinity;
  const bothHigh = rows
    .filter((c) => c.perChild >= topQuarterThreshold && c.netRate > 0 && c.population >= 50000)
    .sort((a, b) => b.netRate - a.netRate)
    .slice(0, 5);
  return (
    <ArticleLayout
      title="教育費が多い街ほど子育て世帯は集まるのか｜子ども1人あたり教育費と転入超過、順位相関-0.46の読み方"
      summary="子ども1人あたりの教育費と転入超過率を1,740自治体で掛け合わせると、順位相関は-0.46でした。教育費が多い側ほど転入はむしろ少なく、その正体は「子どもが少ない街ほど1人あたりが大きく見える」分母の構造でした。"
      heroLabel="教育費と転入超過の順位相関(1,740自治体)"
      heroValue="-0.46"
      rankingLink="/ranking/education-expense"
      path={PATH}
      tags={["child"]}
      publishedAt="2026-12-28"
      dataNote="教育費は総務省「地方財政状況調査」2022年度決算に基づく当サイト収録値（千円）、人口・子ども人口は2020年（令和2年）国勢調査、転入・転出は住民基本台帳ベースで2020年を基準年とする当サイト収録値です（転入超過率は2020年人口で割って算出）。全1,741自治体のうち、子ども人口が0で1人あたりを定義できない福島県双葉町を除く対象1,740自治体が対象で、教育費と人口・転入転出では時期がずれるため因果関係を示すものではありません。"
      top3={[
        { rank: 1, name: "教育費が多い側4分の1の転入超過率(中央値)", value: "-0.77%" },
        { rank: 2, name: "教育費が少ない側4分の1の転入超過率(中央値)", value: "-0.09%" },
        { rank: 3, name: "対象自治体", value: "1,740自治体" },
      ]}
    >
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
      <ArticleDataNote slug="education-expense-migration-cross-analysis" />
      <div style={box}>
        <h2>困りごとへの結論：教育費の順位で引っ越し先を選ぶと、逆向きの数字を掴みます</h2>
        <p>「教育にお金をかけている街なら、子育て世帯も集まっているはず」。引っ越し先を比べるときに自然な仮説ですが、子ども1人あたりの教育費と転入超過率を<strong>1,740自治体</strong>で掛け合わせると、順位相関は<strong>-0.46</strong>と、はっきり逆向きでした。</p>
        <p>教育費が多い側4分の1では、転入超過率の中央値は<strong>-0.77%</strong>で、転入超過だった自治体は<strong>10.8%</strong>だけ。一方、教育費が少ない側4分の1は中央値<strong>-0.09%</strong>、転入超過は<strong>40.7%</strong>でした。「教育費が多い＝子育て世帯に選ばれている」とは、全国の数字では言えません。</p>
      </div>
      <div style={box}>
        <h2>理由は分母です。子どもが少ない街ほど、1人あたりは大きく見えます</h2>
        <div style={{ overflowX: "auto" }}><table style={tbl}><thead><tr><th style={th}>子ども1人あたり教育費</th><th style={thR}>自治体数</th><th style={thR}>教育費中央値</th><th style={thR}>転入超過率中央値</th><th style={thR}>人口中央値</th><th style={thR}>子ども割合中央値</th></tr></thead>
        <tbody>{bands.map((b) => (<tr key={b.label}><td style={{ ...td, fontWeight: 600 }}>{b.label}</td><td style={tdR}>{b.n.toLocaleString()}</td><td style={tdR}>{Math.round(b.perChild).toLocaleString()}千円</td><td style={tdR}>{b.net.toFixed(2)}%</td><td style={tdR}>{Math.round(b.pop).toLocaleString()}人</td><td style={tdR}>{b.childShare.toFixed(1)}%</td></tr>))}</tbody></table></div>
        <p style={{ fontSize: 13, color: "#6b7280" }}>※この記事の「中央値」は、値を小さい順に並べたときに真ん中より大きい側の値（上側中央値）です。対象数が偶数の場合は、真ん中2件の平均で出す通常の中央値とわずかに異なることがあります。基準年は、教育費が2022年度決算、人口・子ども人口が2020年（令和2年）国勢調査、転入・転出が住民基本台帳ベースで2020年を基準年とする収録値です。</p>
        <p>教育費が多い側は、人口中央値が約4,300人、子ども割合の中央値も9.3%と、小規模で子どもの少ない自治体が中心です。学校施設の維持や教職員の配置のように、子どもの人数によらずかかる費用を少ない人数で割るため、1人あたりは自動的に大きくなります。逆に、子育て世帯が集まる大きな街では分母が厚く、1人あたりは小さく見えます。</p>
        <p>つまりこの指標は「手厚さの順位」ではなく、「規模と子ども割合を映す鏡」に近いのです。苦手分野として読むなら、教育費の多さそのものではなく、子どもが減る中で施設をどう維持していくかという伸びしろの課題が見えてきます。</p>
      </div>
      <div style={box}>
        <h2>例外もあります。教育費も転入も厚い大きな街</h2>
        <div style={{ overflowX: "auto" }}><table style={tbl}><thead><tr><th style={th}>自治体</th><th style={thR}>子ども1人あたり教育費</th><th style={thR}>転入超過率</th><th style={thR}>人口</th></tr></thead>
        <tbody>{bothHigh.map((c) => (<tr key={c.code}><td style={{ ...td, fontWeight: 600 }}><Link prefetch={false} href={`/city/${c.code}`} style={link}>{c.name}</Link></td><td style={tdR}>{Math.round(c.perChild).toLocaleString()}千円</td><td style={tdR}>{c.netRate.toFixed(2)}%</td><td style={tdR}>{c.population.toLocaleString()}人</td></tr>))}</tbody></table></div>
        <p>人口5万人以上で、子ども1人あたり教育費が「多い側4分の1」（約924千円以上）に入り、転入超過でもある自治体は3自治体で、東京都中央区（988千円）・文京区（926千円）と大阪市（967千円）でした。税収の土台が厚く、雇用と住宅供給もある大都市部では、教育費と転入が両立します。例外の共通点は「教育費」単独ではなく、都市としての集積そのものでした。</p>
      </div>
      <div style={box}>
        <h2>次の一手：引っ越し判断では、この3点に置き換えてください</h2>
        <p><strong>判断してよいこと：</strong>教育費の1人あたり額を、街の規模と子ども割合の手がかりとして読むことです。小さな自治体で額が大きいのは、施設を守っている姿の表れでもあります。</p>
        <p><strong>判断してはいけないこと：</strong>順位の上下で子育て支援の手厚さを決めることです。世帯に直接届く制度は、額の大小とは別に決まります。</p>
        <p>候補地では、①保育の入りやすさと待機の最新値、②通学区域の児童数・学級数と今後の見込み、③医療費助成や給食費など世帯負担の制度、を確認してください。手順は<Link prefetch={false} href="/guides/child-rearing-migration" style={link}>子育て移住ガイド</Link>、学校規模の読み方は<Link prefetch={false} href="/articles/school-crowding" style={link}>学校規模ランキング分析</Link>、教育費そのものは<Link prefetch={false} href="/ranking/education-expense" style={link}>教育費ランキング</Link>で確認できます。</p>
      </div>
      <div style={box}>
        <h2>よくある質問</h2>
        {faq.map((f) => (<div key={f.q}><h3>{f.q}</h3><p>{f.a}</p></div>))}
      </div>
    </ArticleLayout>
  );
}
