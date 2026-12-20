import Link from "next/link";
import ArticleDataNote from "@/lib/ArticleDataNote";
import { notFound } from "next/navigation";
import { isReleased, releaseDate } from "@/lib/release";

import ArticleLayout from "@/components/ArticleLayout";
import ClusterLinks from "@/components/ClusterLinks";
import JsonLd from "@/components/JsonLd";
import { isDesignatedCity } from "@/lib/designatedCities";
import { getMunicipalitiesPop, getCitiesPopWithTokyo23, isShi, shortName } from "@/lib/cityPopulation";

const TIERS = [
  { min: 1_000_000, label: "100万人以上", href: "/articles/million-cities" },
  { min: 500_000, label: "50万人以上", href: "/ranking/large-cities" },
  { min: 400_000, label: "40万人以上", href: undefined },
  { min: 300_000, label: "30万人以上", href: isReleased("/ranking/mid-cities") ? "/ranking/mid-cities" : undefined },
  { min: 200_000, label: "20万人以上", href: undefined },
  { min: 100_000, label: "10万人以上", href: undefined },
  { min: 50_000, label: "5万人以上", href: undefined },
];

function getData() {
  const { rows, label, use2025 } = getMunicipalitiesPop();
  const shi = rows.filter((c) => isShi(c.name));
  const tokyo23 = getCitiesPopWithTokyo23().rows.find((c) => c.name === "東京都 特別区部");
  const counts = TIERS.map((t) => ({ ...t, shi: shi.filter((c) => c.population >= t.min) }));
  const sortedPop = shi.map((c) => c.population).sort((a, b) => a - b);
  const median = sortedPop[Math.floor(sortedPop.length / 2)];
  const smallestShi = [...shi].sort((a, b) => a.population - b.population)[0];
  // 人口10万人以上の市に住む人の割合(全国の総人口に対する比率)
  const totalPop = rows.reduce((s, c) => s + c.population, 0);
  const bigPop = shi.filter((c) => c.population >= 100_000).reduce((s, c) => s + c.population, 0);
  const bigShare = totalPop > 0 ? (bigPop / totalPop) * 100 : 0;
  return { shi, counts, tokyo23, median, label, use2025, smallestShi, bigShare };
}

export function generateMetadata() {
  const { counts, shi, use2025 } = getData();
  const c = (min: number) => counts.find((x) => x.min === min)!.shi.length;
  return {
    alternates: { canonical: "/articles/city-population-tiers" },
    // 2026-12-15 CTR改善: GSC6か月で3,645表示・CTR2.06%・7.7位。
    // クエリは「人口30万人 都市」「人口50万人以上の都市」「40万人 都市」など
    // 規模の数字から入る形が多いため、タイトルに30万・50万・100万を並べ、
    // 説明文にも40万人以上の市数を追加した。
    title: `人口30万人・50万人・100万人以上の都市一覧${use2025 ? "【2025年】" : ""}何市ある？40万人台も`,
    description: `全国${shi.length}市を人口規模で区切ると、100万人以上${c(1_000_000)}市・50万人以上${c(500_000)}市・40万人以上${c(400_000)}市・30万人以上${c(300_000)}市・10万人以上${c(100_000)}市${use2025 ? "(2025年国勢調査)" : ""}。30万人台・40万人台の都市名と、政令指定都市・中核市の人口要件も整理しました。`,
  };
}

export default function Page() {
  // 予約公開(lib/release.ts)。日付が来るまでは 404
  if (!isReleased("/articles/city-population-tiers")) notFound();
  const { shi, counts, tokyo23, median, label, use2025, smallestShi, bigShare } = getData();
  const c = (min: number) => counts.find((x) => x.min === min)!.shi;
  const under50k = shi.length - c(50_000).length;
  const designated = shi.filter((x) => isDesignatedCity(x.name));
  const smallestDesignated = [...designated].sort((a, b) => a.population - b.population)[0];

  // 「人口○万人はどれくらい？」という規模感の疑問に答えるための帯域別集計
  const bandDefs = [
    { label: "100万人以上", min: 1_000_000, max: Infinity, note: "政令指定都市でも届かない市がある、日本最大級の規模" },
    { label: "50万〜100万人", min: 500_000, max: 1_000_000, note: "政令指定都市の人口要件(50万人以上)を満たす規模" },
    { label: "30万〜50万人", min: 300_000, max: 500_000, note: "中核市の要件(20万人)を大きく上回り、県内最大級の都市が多い規模" },
    { label: "20万〜30万人", min: 200_000, max: 300_000, note: "中核市の人口要件ラインに届く規模" },
    { label: "10万〜20万人", min: 100_000, max: 200_000, note: "地方の中心都市クラスの規模" },
    { label: "5万〜10万人", min: 50_000, max: 100_000, note: "市の人口要件(原則5万人以上)を満たす規模" },
    { label: "5万人未満", min: 0, max: 50_000, note: "市制施行後に人口が減った市や、合併で誕生した市" },
  ];
  const bands = bandDefs.map((b) => {
    const inBand = shi.filter((x) => x.population >= b.min && x.population < b.max);
    const examples = [...inBand].sort((a, z) => z.population - a.population).slice(0, 2);
    return { ...b, count: inBand.length, examples };
  });
  const over300k = c(300_000).length;

  const faq = [
    {
      q: "人口100万人以上の市はいくつありますか？",
      a: `「市」だけで数えると${c(1_000_000).length}市です。東京都特別区部(23区の合計)を1つの都市として数えると${c(1_000_000).length + 1}都市になります(${label})。`,
    },
    {
      q: "政令指定都市・中核市になるには人口がいくら必要ですか？",
      a: "政令指定都市は法律上は人口50万人以上、中核市は人口20万人以上が要件です。ただし政令指定都市は人口だけで決まらず、実際の運用ではおおむね70万人以上が目安とされてきました。",
    },
    {
      q: "人口10万人以上の市は全国にいくつありますか？",
      a: `${c(100_000).length}市です(全${shi.length}市のうち${((c(100_000).length / shi.length) * 100).toFixed(0)}%。${label})。市の人口の中央値は約${(median / 10000).toFixed(1)}万人でした。`,
    },
    {
      q: "人口が最も少ない市はどこですか？",
      a: `${smallestShi.name}で、人口は${smallestShi.population.toLocaleString()}人です(${label})。市になるには原則5万人以上が必要ですが、市制施行後に人口が減少した市や、合併特例で誕生した市は、5万人未満でも市として存続しています。`,
    },
    {
      q: "人口30万人の市は、どれくらいの規模ですか？",
      a: `全国${shi.length}市のうち、人口30万人以上は${over300k}市(約${((over300k / shi.length) * 100).toFixed(0)}%)しかありません。中核市の人口要件(20万人)を大きく上回り、県内最大級の都市が多い規模です。他の規模との比較は、この記事の「規模感の目安」の表で確認できます。`,
    },
    {
      q: "人口10万人以上の市には、日本の人口の何割が住んでいますか？",
      a: `約${bigShare.toFixed(0)}%です。市の数では人口10万人以上は全体の${((c(100_000).length / shi.length) * 100).toFixed(0)}%しかありませんが、人口では日本全体の約${bigShare.toFixed(0)}%が集中しています。`,
    },
  ];

  return (
    <ArticleLayout
      title={`人口規模別の都市一覧｜100万人・50万人・30万人・10万人以上は何市？`}
      summary={`全国${shi.length}市を人口で区切って数えました。100万人以上${c(1_000_000).length}市、50万人以上${c(500_000).length}市、30万人以上${c(300_000).length}市、10万人以上${c(100_000).length}市。市の約${((under50k / shi.length) * 100).toFixed(0)}%は人口5万人未満です。`}
      heroLabel="人口10万人以上の市"
      heroValue={`${c(100_000).length}市`}
      rankingLink={isReleased("/ranking/mid-cities") ? "/ranking/mid-cities" : "/ranking/large-cities"}
      path="/articles/city-population-tiers"
      tags={["population"]}
      publishedAt={releaseDate("/articles/city-population-tiers", "2026-10-15")}
      updatedAt="2026-11-29"
      dataNote={`${label}(総務省統計局)。「市」のみ集計し、東京都特別区は含めていません。`}
      top3={[
        { rank: 1, name: "人口100万人以上", value: `${c(1_000_000).length}市` },
        { rank: 2, name: "人口50万人以上", value: `${c(500_000).length}市` },
        { rank: 3, name: "人口30万人以上", value: `${c(300_000).length}市` },
      ]}
    >
      <ArticleDataNote slug="city-population-tiers" />
      <div style={box}>
        <h2>人口規模別の市の数</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={th}>人口規模</th>
                <th style={thR}>市の数</th>
                <th style={thR}>全体に占める割合</th>
                <th style={th}>詳しい一覧</th>
              </tr>
            </thead>
            <tbody>
              {counts.map((t) => (
                <tr key={t.min}>
                  <td style={td}>{t.label}</td>
                  <td style={tdR}>{t.shi.length}市</td>
                  <td style={tdR}>{((t.shi.length / shi.length) * 100).toFixed(1)}%</td>
                  <td style={td}>
                    {t.href ? (
                      <Link prefetch={false} href={t.href} style={link}>
                        一覧を見る
                      </Link>
                    ) : (
                      "―"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {tokyo23 && (
          <p style={{ marginTop: 12, fontSize: 14, color: "#6b7280" }}>
            東京都特別区部(23区の合計)の人口は{tokyo23.population.toLocaleString()}人です。特別区は「市」ではないため上の表には含めていません。
            特別区部を1つの都市として数える「100万人都市一覧」では、人口100万人以上は{c(1_000_000).length + 1}都市になります。
          </p>
        )}
      </div>

      <div style={box}>
        <h2>人口○万人はどれくらい？規模感の目安</h2>
        <p>
          「人口30万人の市」と言われても、大きいのか小さいのかは分かりにくいものです。
          全国{shi.length}市の中で、その規模の市がいくつあるかで見ると位置づけがつかめます。
          たとえば人口30万人以上は{over300k}市(全体の約{((over300k / shi.length) * 100).toFixed(0)}%)で、
          中核市の要件(人口20万人以上)を大きく上回る規模です。
        </p>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={th}>人口規模</th>
                <th style={thR}>市の数</th>
                <th style={th}>代表例(人口順)</th>
                <th style={th}>位置づけ</th>
              </tr>
            </thead>
            <tbody>
              {bands.map((b) => (
                <tr key={b.label}>
                  <td style={td}>{b.label}</td>
                  <td style={tdR}>{b.count}市</td>
                  <td style={td}>{b.examples.map((x) => shortName(x.name)).join("・")}</td>
                  <td style={td}>{b.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ marginTop: 12, fontSize: 14, color: "#6b7280" }}>
          市の人口の中央値は約{(median / 10000).toFixed(1)}万人です。「○万人」という数字を見たら、
          まず中央値と比べてみると規模感がつかめます。
        </p>
      </div>

      <div style={box}>
        <h2>人口100万人以上の市({c(1_000_000).length}市)</h2>
        <p>{c(1_000_000).map((x) => shortName(x.name)).join("・")}</p>
        <h2>人口50万人台の市({c(500_000).length - c(1_000_000).length}市)</h2>
        <p>
          {c(500_000)
            .filter((x) => x.population < 1_000_000)
            .map((x) => shortName(x.name))
            .join("・")}
        </p>
        <p style={{ fontSize: 14, color: "#6b7280" }}>
          ここには人口50万〜100万人の市がすべて入っています。{smallestDesignated ? `政令指定都市の中で最も人口が少ないのは${shortName(smallestDesignated.name)}(${smallestDesignated.population.toLocaleString()}人)です。` : ""}
        </p>
      </div>

      <div style={box}>
        <h2>市・中核市・政令指定都市の人口要件</h2>
        <table style={tbl}>
          <thead>
            <tr>
              <th style={th}>区分</th>
              <th style={th}>人口の要件(法律上)</th>
              <th style={th}>メモ</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={td}>市</td>
              <td style={td}>5万人以上(地方自治法)</td>
              <td style={td}>合併特例などで5万人未満の市もある</td>
            </tr>
            <tr>
              <td style={td}>中核市</td>
              <td style={td}>20万人以上</td>
              <td style={td}>2015年に要件が人口20万人以上に統一された</td>
            </tr>
            <tr>
              <td style={td}>政令指定都市</td>
              <td style={td}>50万人以上</td>
              <td style={td}>実際の運用では70万人程度以上が目安</td>
            </tr>
          </tbody>
        </table>
        <p style={{ marginTop: 12 }}>
          {use2025 ? "令和7年国勢調査" : "国勢調査"}で見ると、市の人口の中央値は約{(median / 10000).toFixed(1)}万人、
          全{shi.length}市のうち人口5万人未満は{under50k}市です。要件を知ったうえで数字を見ると、
          「市」という名前から連想する規模と実際の人口にはかなり幅があることが分かります。
          {isReleased("/ranking/smallest-cities") && (
            <>
              人口が最も少ない側は
              <Link prefetch={false} href="/ranking/smallest-cities" style={link}>
                人口が少ない市ランキング
              </Link>
              で確認できます。
            </>
          )}
        </p>
      </div>

      <div style={box}>
        <h2>人口規模で、暮らしはどう変わるか</h2>
        <p>
          市の数で見ると人口10万人以上は全体の{((c(100_000).length / shi.length) * 100).toFixed(0)}%しか
          ありませんが、そこに住む人は日本の総人口の<strong>約{bigShare.toFixed(0)}%</strong>に
          なります。日本の「ふつうの暮らし」の多くは、実は人口10万人以上の市で
          営まれている計算です。
        </p>
        <p>
          一般に、人口規模が大きい市ほど、総合病院・大学・大型商業施設・鉄道の
          本数といった「専門的なサービス」がそろいやすくなります。一方で、
          家賃や地価は高くなりがちです。逆に小規模な市は、住居費が抑えられる
          代わりに、進学・通院・買い物で近隣の市へ出る前提の暮らしになります。
          移住先を検討するときは、市の人口そのものより「車で30分圏に何があるか」を
          含めて考えるのが現実的です。
        </p>
        <p>
          なお、人口規模と行政サービスの手厚さは単純には結びつきません。
          財政力には自治体ごとに大きな差があり、人口が少なくても財政が
          健全な自治体、大きくても厳しい自治体があります。財政の側面は
          <Link prefetch={false} href="/ranking/finance" style={link}>
            財政力指数ランキング
          </Link>
          で確認できます。
        </p>
        <p>
          全自治体の人口そのものの順位は
          <Link prefetch={false} href="/ranking/population" style={link}>
            市区町村の人口ランキング
          </Link>
          、面積あたりの密集度で見た順位は
          <Link prefetch={false} href="/ranking/density" style={link}>
            人口密度ランキング
          </Link>
          にまとめています。規模の区分とあわせて見ると、都市の立ち位置が
          より立体的に分かります。
        </p>
      </div>

      <div style={box}>
        <h2>人口5万人未満の市が残る理由</h2>
        <p>
          市の要件は人口5万人以上ですが、実際に5万人を下回る市は珍しくありません。
          最も少ない{smallestShi.name}は{smallestShi.population.toLocaleString()}人です。
          これは、市制を施行した後に人口が減少しても市でなくなることはないこと、
          「平成の大合併」の時期には合併を促す特例で要件が緩和されたことが
          理由です。人口が減っても、住所の表記や行政の区分が自動で町に戻る
          ことはありません。
        </p>
        <p>
          つまり「市かどうか」は現在の規模ではなく、歴史的な経緯で決まっている
          部分が大きい区分です。規模を知りたいときは、区分ではなく人口の
          実数を見る必要があります。
        </p>
      </div>

      

      <div style={box}>
        <h2>人口5万人未満の市が残る理由と、規模の読み方</h2>
        <p>全国792市を規模で区切ると、100万人以上11市・50万人以上26市・30万人以上70市・10万人以上255市（2025年国勢調査）という分布になります。一方で人口5万人未満の市も少なくありません。市になる要件は人口5万人以上が原則ですが、合併や歴史的経緯で要件を下回っても市であり続ける自治体があります。つまり「市」という肩書きは現在の人口規模を保証せず、規模の小さい市と規模の大きい町が並存しています。</p>
        <p>人口の原典は国勢調査で、結果は<a href="https://www.e-stat.go.jp/" target="_blank" rel="noopener noreferrer" style={link}>e-Stat</a>で確認できます。政令指定都市・中核市の人口要件は制度上の区分であり、要件を満たすことと指定を受けることは別です。規模の区分は行政サービスの範囲を考える目安にはなりますが、暮らしの質そのものではありません。</p>
        <p>規模感を使う手順は、①候補地がどの規模帯かを確認する、②同規模帯の都市同士で比べる（100万人都市と5万人市を同じ物差しで比べない）、③規模が小さい場合は隣接する中核都市までの距離を測る、④将来推計で規模帯がどう動くかを見る、の順です。人口規模は、店や病院の集まりやすさの前提条件として読むのが適切です。</p>
      </div>
<div style={box}>
        <h2>よくある質問：人口30万人・50万人・100万人以上の都市一覧何市ある？40万人台も</h2>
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

      <ClusterLinks current="/articles/city-population-tiers" />
    </ArticleLayout>
  );
}

const box: React.CSSProperties = {
  background: "#fff",
  padding: 16,
  borderRadius: 12,
  border: "1px solid #e5e7eb",
  marginBottom: 20,
  lineHeight: 1.9,
};
const tbl: React.CSSProperties = { width: "100%", borderCollapse: "collapse", fontSize: 14 };
const th: React.CSSProperties = { padding: "8px 10px", borderBottom: "2px solid #e5e7eb", textAlign: "center", whiteSpace: "nowrap" };
const thR: React.CSSProperties = { ...th, textAlign: "right" };
const td: React.CSSProperties = { padding: "8px 10px", borderBottom: "1px solid #f3f4f6", textAlign: "center" };
const tdR: React.CSSProperties = { ...td, textAlign: "right", fontVariantNumeric: "tabular-nums" };
const link: React.CSSProperties = { color: "#2563eb", textDecoration: "underline" };
