import Link from "next/link";
import ArticleDataNote from "@/lib/ArticleDataNote";
import ArticleLayout from "@/components/ArticleLayout";
import JsonLd from "@/components/JsonLd";
import { getMunicipalities } from "@/lib/municipalities";

const PATH = "/articles/vacant-house-migration-cross-analysis";
export const metadata = {
  alternates: { canonical: PATH },
  title: "空き家が多い街に人は戻ってくるのか｜空き家率と転入超過、順位相関-0.54と別荘地の例外",
  description: "空き家率と転入超過率を両方のデータがある1,059自治体で掛け合わせると、順位相関は-0.54でした。空き家率が低い側では54.2%の自治体が転入超過、高い側では6.4%だけ。ただし北杜市・茅野市のような別荘地では空き家率が高くても転入超過で、空き家の中身が結論を分けていました。",
};
const faq = [
  { q: "空き家率が高い街は、人が離れている街ですか？", a: "多くの場合はその傾向があります。1,059自治体では順位相関-0.54で、空き家率が高い側4分の1のうち転入超過だったのは6.4%だけでした。ただし別荘・セカンドハウスが多い観光地では、空き家率が高くても転入超過の例があります。" },
  { q: "空き家バンクで安く住める街は、どう見分ければよいですか？", a: "空き家率ではなく、バンクの登録件数と成約実績、物件の状態、水道・買い物・医療までの距離を確認してください。率が高くても、売買・賃貸に出ている物件が少ない自治体は少なくありません。" },
  { q: "空き家率のデータがない自治体があるのはなぜですか？", a: "住宅・土地統計調査では、住宅数が公表されない小規模な自治体があります。当サイトで両方のデータがそろうのは1,059自治体で、全国すべての自治体ではありません。" },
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
    .filter((c) => c.vacantHouseCount != null && c.totalHousingCount != null && c.totalHousingCount > 0 && c.inMigrants != null && c.outMigrants != null && c.population > 0)
    .map((c) => ({
      ...c,
      vacRate: ((c.vacantHouseCount ?? 0) / (c.totalHousingCount ?? 1)) * 100,
      netRate: (((c.inMigrants ?? 0) - (c.outMigrants ?? 0)) / c.population) * 100,
    }))
    .sort((a, b) => a.vacRate - b.vacRate);
  const bands = [0, 1, 2, 3].map((i) => {
    const sel = rows.slice(Math.floor((i * rows.length) / 4), Math.floor(((i + 1) * rows.length) / 4));
    return {
      label: ["空き家率が低い側 4分の1", "低い側から2番目", "高い側から2番目", "空き家率が高い側 4分の1"][i],
      n: sel.length,
      vac: median(sel.map((c) => c.vacRate)),
      net: median(sel.map((c) => c.netRate)),
      plusShare: (sel.filter((c) => c.netRate > 0).length / sel.length) * 100,
    };
  });
  const exceptions = rows
    .filter((c) => c.vacRate >= 25 && c.netRate > 0 && c.population >= 30000)
    .sort((a, b) => b.vacRate - a.vacRate)
    .slice(0, 5);
  return (
    <ArticleLayout
      title="空き家が多い街に人は戻ってくるのか｜空き家率と転入超過、順位相関-0.54と別荘地の例外"
      summary="空き家率と転入超過率を1,059自治体で掛け合わせると、順位相関は-0.54でした。空き家率が低い側では54.2%が転入超過、高い側では6.4%だけ。ただし別荘地では空き家率が高くても人が集まる例外がありました。"
      heroLabel="空き家率と転入超過の順位相関(1,059自治体)"
      heroValue="-0.54"
      rankingLink="/ranking/vacant-house"
      path={PATH}
      tags={["geography"]}
      publishedAt="2026-12-27"
      dataNote="空き家率は総務省統計局「令和5年住宅・土地統計調査」（2023年）に基づく当サイト収録値、人口は2020年（令和2年）国勢調査、転入・転出は住民基本台帳ベースで2020年を基準年とする当サイト収録値です（転入超過率は2020年人口で割って算出）。両方のデータがある1,059自治体が対象で、住宅数が公表されない小規模自治体は含まれません。空き家率と人口・転入転出では時期がずれるため因果関係を示すものではありません。"
      top3={[
        { rank: 1, name: "空き家率が低い側で転入超過の自治体", value: "54.2%" },
        { rank: 2, name: "空き家率が高い側で転入超過の自治体", value: "6.4%" },
        { rank: 3, name: "対象自治体", value: "1,059自治体" },
      ]}
    >
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
      <ArticleDataNote slug="vacant-house-migration-cross-analysis" />
      <div style={box}>
        <h2>困りごとへの結論：空き家が多いことは「住みやすさの余り」ではなく、たいてい人の動きの結果でした</h2>
        <p>「空き家が多い街なら、安く住めて移住のチャンスではないか」。空き家率と転入超過率を両方のデータがある<strong>1,059自治体</strong>で掛け合わせると、順位相関は<strong>-0.54</strong>と、はっきり逆向きでした。</p>
        <p>空き家率が低い側4分の1では<strong>54.2%</strong>の自治体が転入超過でしたが、高い側4分の1では<strong>6.4%</strong>だけ。空き家が多い街に人が戻ってきている姿は、全国の数字では少数派です。空き家は「これから人が入る余白」というより、「人が離れた結果として残った住宅」である場合が多い、というのが実測の結論です。</p>
      </div>
      <div style={box}>
        <h2>段階ごとに分けると、転入の姿はきれいな階段になります</h2>
        <div style={{ overflowX: "auto" }}><table style={tbl}><thead><tr><th style={th}>空き家率</th><th style={thR}>自治体数</th><th style={thR}>空き家率中央値</th><th style={thR}>転入超過率中央値</th><th style={thR}>転入超過の自治体</th></tr></thead>
        <tbody>{bands.map((b) => (<tr key={b.label}><td style={{ ...td, fontWeight: 600 }}>{b.label}</td><td style={tdR}>{b.n.toLocaleString()}</td><td style={tdR}>{b.vac.toFixed(1)}%</td><td style={tdR}>{b.net.toFixed(2)}%</td><td style={tdR}>{b.plusShare.toFixed(1)}%</td></tr>))}</tbody></table></div>
        <p style={{ fontSize: 13, color: "#6b7280" }}>※この記事の「中央値」は、値を小さい順に並べたときに真ん中より大きい側の値（上側中央値）です。対象数が偶数の場合は、真ん中2件の平均で出す通常の中央値とわずかに異なることがあります。基準年は、空き家率が2023年、人口が2020年（令和2年）国勢調査、転入・転出が住民基本台帳ベースで2020年を基準年とする収録値です。</p>
        <p>空き家率の中央値が9.3%のグループでは転入超過率の中央値が+0.04%、22.2%のグループでは-0.54%と、段階が上がるごとに人の動きが細くなります。住宅が余ることと人が集まることは、全国では逆向きに重なっていました。</p>
        <p>苦手分野として読むなら、空き家率の高い自治体の課題は「物件の安さ」ではなく、買い物・医療・交通といった暮らしの基盤をどう保つかという伸びしろの側にあります。</p>
      </div>
      <div style={box}>
        <h2>例外は別荘地です。空き家率が高くても転入超過の街</h2>
        <div style={{ overflowX: "auto" }}><table style={tbl}><thead><tr><th style={th}>自治体</th><th style={thR}>空き家率</th><th style={thR}>転入超過率</th><th style={thR}>人口</th></tr></thead>
        <tbody>{exceptions.map((c) => (<tr key={c.code}><td style={{ ...td, fontWeight: 600 }}><Link prefetch={false} href={`/city/${c.code}`} style={link}>{c.name}</Link></td><td style={tdR}>{c.vacRate.toFixed(1)}%</td><td style={tdR}>{c.netRate.toFixed(2)}%</td><td style={tdR}>{c.population.toLocaleString()}人</td></tr>))}</tbody></table></div>
        <p>山梨県北杜市や長野県茅野市のように、別荘・セカンドハウスが多い地域では、空き家率が高くても転入超過でした。統計の「空き家」には、普段は住んでいない別荘や賃貸用住宅も含まれます。同じ高い空き家率でも、「別荘地の季節性」と「人口流出の結果」では意味が正反対で、この見分けが住まい探しの分かれ目です。</p>
      </div>
      <div style={box}>
        <h2>次の一手：空き家で移住を考えるなら、この3点を確認してください</h2>
        <p><strong>判断してよいこと：</strong>空き家率を、人の動きの結果を映す指標として読むことです。率が高い街では、暮らしの基盤が保たれているかを先に確かめる必要があります。</p>
        <p><strong>判断してはいけないこと：</strong>「空き家が多い＝安く住める物件が多い」と決めることです。率に数えられる住宅の多くは、売買・賃貸に出ていないものを含みます。</p>
        <p>候補地では、①空き家バンクの登録件数と成約実績、②物件から買い物・医療・駅までの距離、③別荘地型か人口流出型かの見分け（転入超過の有無）、を確認してください。空き家の中身の読み方は<Link prefetch={false} href="/articles/vacant-house-analysis" style={link}>空き家率ランキング分析</Link>、移住先の絞り方は<Link prefetch={false} href="/guides/vacant-houses-land-prices" style={link}>空き家・地価ガイド</Link>、率は<Link prefetch={false} href="/ranking/vacant-house" style={link}>空き家率ランキング</Link>で確認できます。</p>
      </div>
      <div style={box}>
        <h2>よくある質問</h2>
        {faq.map((f) => (<div key={f.q}><h3>{f.q}</h3><p>{f.a}</p></div>))}
      </div>
    </ArticleLayout>
  );
}
