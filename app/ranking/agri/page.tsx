import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isReleased } from "@/lib/release";

import AdSense from "@/components/AdSense";
import Breadcrumbs from "@/components/Breadcrumbs";
import DataAsOf from "@/components/DataAsOf";
import RankingEditorial from "@/components/ranking/RankingEditorial";
import { AGRI_GROUPS, AGRI_META, getAgriItem, oku, topPublished } from "@/lib/agriOutput";
import RankingTools from "../RankingTools";
import { AGRI_NOINDEX_SLUGS } from "@/lib/rankingData";

export const metadata: Metadata = {
  alternates: { canonical: "/ranking/agri" },
  title: "農業産出額 市町村ランキング【令和6年】米・果実・畜産の品目別",
  description:
    "農林水産省「市町村別農業産出額(推計)」令和6年をもとに、米・みかん・りんご・いちご・肉用牛・豚・鶏卵など、品目別に産出額が多い市町村を全国順位で一覧。推計の読み方と、数値が非公表の市町村の扱いも解説します。",
};

export default function AgriHubPage() {
  // 予約公開(lib/release.ts)。日付が来るまでは 404
  if (!isReleased("/ranking/agri")) notFound();
  const total = getAgriItem("total");
  const t1 = total?.top[0];
  return (
    <main style={{ maxWidth: 980, margin: "0 auto", padding: "28px 24px" }}>
      <Breadcrumbs items={[{ name: "ランキング", href: "/ranking" }, { name: "農業産出額" }]} />
      <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 10 }}>🌾 農業産出額 市町村ランキング(品目別)</h1>

      <DataAsOf text="農林水産省「市町村別農業産出額(推計)」令和6年(2026年9月訂正反映)" />

      <p style={{ lineHeight: 1.9, color: "#374151" }}>
        農林水産省が公表している市町村別農業産出額(推計)から、品目別に産出額が多い市町村を並べました。{t1 && (
          <>
            令和6年の農業産出額の総合1位は
            <strong>
              {t1.city}({t1.pref})
              {t1.v != null ? `の${oku(t1.v)}億円` : ""}
            </strong>
            です。
          </>
        )}
        ただし、これは都道府県の産出額を作付面積や飼養頭数などで市町村に割り振った<strong>推計</strong>で、市町村ごとの価格や
        単収の違いは反映されません。実際の販売額や収穫量とは一致しない点に注意してください。
      </p>

      <RankingEditorial>
        <p style={{ margin: "0 0 10px" }}>
          農業産出額の総合1位は田原市の933.6億円で、都城市(920.7億円)、新潟市(710.1億円)、別海町(703.0億円)、鉾田市(663.8億円)が続きます。田原市は総合に加えてキャベツと花きでも1位、都城市は肉用牛と豚で1位と、「農業の強い市町村」は複数の品目にまたがって顔を出します。
        </p>
        <p style={{ margin: "0 0 10px" }}>
          顔ぶれは、畜産の大規模産地(都城市、別海町)、野菜の大産地(田原市、鉾田市)、水田地帯の大都市(新潟市)とタイプさまざまです。この数値は、都道府県の産出額を作付面積や飼養頭数などで市町村に割り振った推計のため、実際の販売額とは一致しません。品目別に見ることで、その地域の農業の「得意分野」が浮かび上がります。
        </p>
              <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}品目別ページへ進む前に、総合順位の読み方を押さえておくと理解が深まります。田原市933.6億円、都城市920.7億円、新潟市710.1億円と上位は数百億円規模ですが、これは畜産・野菜・米など複数品目の合計です。総合上位の自治体がすべての品目で強いわけではなく、田原市はキャベツと花き、都城市は肉用牛と豚というように、得意分野は品目別ページで初めて見えてきます。総合は「農業の規模」、品目別は「農業の個性」を知るための入口です。</p>
        <p style={{ margin: "0 0 10px" }}>{/* v49-editorial */}数値は農林水産省「市町村別農業産出額（推計）」令和6年で、都道府県の産出額を作付面積や飼養頭数などで市町村に割り振った推計です。価格の高いブランド産地の実力はそのまま反映されず、数値が非公表（秘匿）の市町村もあります。ふるさと納税の返礼品や特産品を探す読者は、品目別ページで産地の顔ぶれを確認し、実際の返礼品の有無は自治体の案内で確かめるのが確実です。各品目ページからこの一覧へ戻れる導線も用意しています。</p>
      </RankingEditorial>

      <AdSense />

      {AGRI_GROUPS.map((g) => ({ ...g, slugs: g.slugs.filter((s) => getAgriItem(s)) }))
        .filter((g) => g.slugs.length > 0)
        .map((g) => (
        <section key={g.title} style={{ marginTop: 28 }}>
          <h2 style={{ fontSize: 22, marginBottom: 10 }}>{g.title}</h2>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 10 }}>
            {g.slugs.map((s) => {
              const it = getAgriItem(s)!;
              const first = it.top[0];
              const pub = topPublished(it)!;
              return (
                <li key={s} style={{ border: "1px solid #e5e7eb", borderRadius: 10, padding: 12, background: "#fff" }}>
                  <Link prefetch={false} href={`/ranking/agri/${s}`} style={{ fontWeight: 700, color: "#1d4ed8" }}>
                    {s === "total" ? "農業産出額(総合)" : `${it.label}の産出額ランキング`}
                  </Link>
                  {AGRI_NOINDEX_SLUGS.includes(s) && (
                    <span style={{ marginLeft: 8, fontSize: 11, color: "#92400e", background: "#fef3c7", borderRadius: 999, padding: "2px 8px" }}>
                      補助ページ
                    </span>
                  )}
                  <div style={{ fontSize: 13, color: "#6b7280", marginTop: 4 }}>
                    1位 {first.city}({first.pref})
                    {first.v == null ? "・非公表" : ` ${oku(first.v)}億円`}
                    {first.v == null && <> ／ 公表値の最多 {pub.city} {oku(pub.v!)}億円</>}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {/* v50: 品目24ページの親集約。品目別ページが「産地はどこか」を担い、
          この親ページは品目を横断した集中度と秘匿の多さの比較を担う。 */}
      <section style={{ marginTop: 36 }}>
        <h2 style={{ fontSize: 22, marginBottom: 10 }}>品目を横断して見る：産地の集中度と、数値が読める範囲</h2>
        <p style={{ lineHeight: 1.9, color: "#374151" }}>
          品目別ページは「その品目の産地はどこか」を特定するためのものです。一方、この一覧では品目どうしを
          横断して比べられます。下の表は、数値が公表されている上位5市町村の合計が公表値合計に占める割合
          (集中度)が高い順です。集中度が高い品目ほど、気候や輸送条件に適した一部の産地に生産が寄っています。
          あわせて、数値が非公表(秘匿)の市町村数も示しました。秘匿が多い品目は、順位は読めても
          合計や割合は公表値の範囲の姿である点に注意してください。
        </p>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr>
                <th style={thL}>品目</th>
                <th style={thL}>1位の市町村</th>
                <th style={thR}>上位5市町村の集中度</th>
                <th style={thR}>公表市町村数</th>
                <th style={thR}>非公表(秘匿)</th>
              </tr>
            </thead>
            <tbody>
              {AGRI_GROUPS.flatMap((g) => g.slugs)
                .map((slug) => ({ slug, item: getAgriItem(slug) }))
                .filter((r): r is { slug: string; item: NonNullable<ReturnType<typeof getAgriItem>> } => r.item != null)
                .map(({ slug, item }) => {
                  const published = item.top.filter((r) => r.v != null);
                  const top5Share =
                    item.total > 0
                      ? (published.slice(0, 5).reduce((sum, r) => sum + (r.v ?? 0), 0) / item.total) * 100
                      : 0;
                  return { slug, item, top5Share };
                })
                .sort((a, b) => b.top5Share - a.top5Share)
                .map(({ slug, item, top5Share }) => (
                  <tr key={slug}>
                    <td style={tdL}>
                      {AGRI_NOINDEX_SLUGS.includes(slug) ? (
                        item.label
                      ) : (
                        <Link prefetch={false} href={`/ranking/agri/${slug}`} style={{ color: "#1d4ed8", fontWeight: 700 }}>
                          {item.label}
                        </Link>
                      )}
                    </td>
                    <td style={tdL}>
                      {item.top[0].city}({item.top[0].pref})
                    </td>
                    <td style={tdR}>約{top5Share.toFixed(0)}%</td>
                    <td style={tdR}>{item.producers.toLocaleString()}</td>
                    <td style={tdR}>{item.secret.toLocaleString()}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        <p style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.8 }}>
          集中度は、数値が公表されている市町村だけの合計に対する割合です。非公表の市町村が多い品目
          (さつまいも・じゃがいもなど)では、実際の集中度とは異なる場合があります。産地の顔ぶれや
          人口1人あたりの姿は、各品目ページの「データで読む」欄で確認できます。
        </p>
      </section>

            <section style={{ marginTop: 36 }}>
        <h2 style={{ fontSize: 22, marginBottom: 10 }}>代表品目と補助品目の使い分け</h2>
        <p style={{ lineHeight: 1.9, color: "#374151" }}>
          品目ページは24ありますが、検索の入口として厚く解説しているのは、総合・米・野菜・果実・
          肉用牛・生乳・りんご・みかんの8品目です。トマトやキャベツ、ねぎ、きゅうりといった個別野菜は
          野菜のページと上位の顔ぶれが大きく重なり、ぶどうは果実のページと重なります。そのため個別品目は
          この一覧から辿る補助ページとして残し、順位表と上位100件の検索・CSVダウンロードはそのまま使える形にしています。
          産地を探す場合は、まずカテゴリ品目で大まかな顔ぶれをつかみ、次に個別品目で絞り込む順序が効率的です。
        </p>
        <p style={{ lineHeight: 1.9, color: "#374151" }}>
          集中度の違いも品目選びの手がかりになります。公表値の上位5市町村が合計に占める割合は、
          りんごで約54%、みかんで約38%、生乳で約17%と高く、特定の産地に寄っています。
          一方、米は約5%、野菜は約6%、総合は約4%と分散しており、全国の多くの市町村が担う品目です。
          集中度が高い品目は気候や地形の条件が産地を決め、低い品目は作付面積や経営規模の積み重ねが順位を作ります。
          ふるさと納税の返礼品や特産品を探す際は、集中度の高い品目ほど産地の個性がはっきり表れる一方、
          実際の返礼品の有無は自治体の案内で確かめる必要があります。
        </p>
        <p style={{ lineHeight: 1.9, color: "#374151" }}>
          判断の手順としては、まず総合で農業の規模を見て、野菜・果実といったカテゴリで得意分野を確かめ、
          個別品目で産地を特定してください。数値が非公表の市町村が多い品目では、合計や割合は公表値だけの計算であり、
          順位の細かな差よりも産地の顔ぶれとして読むことが大切です。推計の按分方法により、ブランド品種の単価差は
          反映されません。金額の大きさと産地の評価を分けて読むことが、この一覧の基本的な使い方です。
        </p>
      </section>

      <RankingTools slug="agri-total" />
      <p style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.8 }}>
        各品目ページにも上位100件の検索・絞り込みとCSVダウンロードがあります。
        代表8品目以外の品目は、この一覧を入口として品目ページへ進む補助ページの形にしています。
      </p>

      <p style={{ marginTop: 32, fontSize: 12, color: "#6b7280", lineHeight: 1.7 }}>
        出典: 農林水産省「市町村別農業産出額(推計)」令和6年(令和8年7月24日公表、同年9月18日訂正)(
        <a href={AGRI_META.url} rel="noopener noreferrer" target="_blank" style={{ color: "#2563eb" }}>
          {AGRI_META.url}
        </a>
        )を加工して作成。
      </p>
    </main>
  );
}

const thL: React.CSSProperties = { padding: "8px 10px", borderBottom: "2px solid #e5e7eb", textAlign: "left", whiteSpace: "nowrap" };
const thR: React.CSSProperties = { ...thL, textAlign: "right" };
const tdL: React.CSSProperties = { padding: "8px 10px", borderBottom: "1px solid #f3f4f6", textAlign: "left" };
const tdR: React.CSSProperties = { ...tdL, textAlign: "right", fontVariantNumeric: "tabular-nums" };
