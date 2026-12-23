import Hero from "@/components/home/Hero";
import NewArrivalsSection from "@/components/home/NewArrivalsSection";
import PurposeSection from "@/components/home/PurposeSection";
import OriginalIndexSection from "@/components/home/OriginalIndexSection";
import RankingSection from "@/components/home/RankingSection";
import HighlightsSection from "@/components/home/HighlightsSection";
import ShowcaseArticles from "@/components/ShowcaseArticles";
import CrossFindings from "@/components/home/CrossFindings";
import AboutSection from "@/components/home/AboutSection";
import AffiliateRecommend from "@/components/AffiliateRecommend";
import RakutenGifts from "@/components/RakutenGifts";
import JsonLd from "@/components/JsonLd";
import DataYearBadge from "@/components/DataYearBadge";
import { SITE_URL, SITE_NAME } from "@/lib/site";

export const metadata = {
  alternates: { canonical: "/" },
  title: {
    absolute:
      "全国自治体データランキング｜人口・出生率・高齢化率を市区町村別に比較",
  },
};

/**
 * トップページの入口は3つに絞る(v51)。
 *   ヒーロー(検索ボックス) → 入口3つ(目的別ガイド/比較ツール/代表分析)
 *   → 代表分析 → 目的別ガイド一覧 → 新着・目的から探す・独自指標・
 *     人気ランキング・注目の読み物・運営者情報(下部)
 * 新着やランキングを入口に並べると、サイトの主役(独自分析と比較の道具)が
 * ぼやけるため、下部に回した。
 *
 * 以前あった次のセクションはトップから外した(部品のファイルは残してある):
 *   記事の全件一覧(ArticlesSection)、都道府県の一覧(PrefectureSection)、
 *   サイトマップ(SitemapSection)、注目記事・ニッチな読み物(HighlightsSection に統合)。
 *   いずれも、ヘッダー・フッター・/articles・サイトマップから辿れる。
 */
export default async function Home() {
  return (
    <main
      style={{
        maxWidth: 1200,
        margin: "0 auto",
        padding: "20px 20px 56px",
      }}
    >
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: SITE_NAME,
          url: SITE_URL,
          potentialAction: {
            "@type": "SearchAction",
            target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/search?q={search_term_string}` },
            "query-input": "required name=search_term_string",
          },
        }}
      />

      <Hero />

      <div style={{ maxWidth: 1000, margin: "24px auto 0" }}>
        <DataYearBadge
          dataYear="人口は令和7年国勢調査。財政・医療などは指標ごとに異なるため、各ページに明記"
          source="公的統計(総務省ほか)"
        />
      </div>

      <CrossFindings />

      {/* 入口は3つだけ(v51)。新着・ランキング等は下部に回す */}
      <section style={{ maxWidth: 1000, margin: "8px auto 40px" }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 16 }}>
          まず、この3つから
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 14,
          }}
        >
          {[
            {
              href: "/guides",
              title: "目的別ガイド",
              body: "子育て移住・老後の医療・財政の安定など、目的ごとに候補を絞る手順を実データで示します。",
            },
            {
              href: "/compare",
              title: "比較ツール",
              body: "気になる2つの自治体を人口・財政・医療など同じ物差しで並べて比べられます。条件から探す街えらびマッチングもここから。",
            },
            {
              href: "#representative-analysis",
              title: "代表分析",
              body: "指標を掛け合わせた独自分析の代表作。直感とずれる結論を、方法と限界つきで読み解きます。",
            },
          ].map((g) => (
            <a
              key={g.href}
              href={g.href}
              style={{
                display: "block",
                border: "1px solid #e5e7eb",
                borderRadius: 14,
                padding: "20px 22px",
                background: "#fff",
                textDecoration: "none",
              }}
            >
              <div style={{ fontSize: 18, fontWeight: 800, color: "#111827", marginBottom: 8 }}>
                {g.title}
              </div>
              <div style={{ fontSize: 13.5, color: "#4b5563", lineHeight: 1.85 }}>
                {g.body}
              </div>
            </a>
          ))}
        </div>
      </section>

      <div id="representative-analysis">
        <ShowcaseArticles />
      </div>

      {/* 目的別ガイドとデータ公開への導線。ランキングは候補を絞る途中の道具として位置づける */}
      <section style={{ maxWidth: 1000, margin: "40px auto 0" }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>
          目的から比べる・データを使う
        </h2>
        <p style={{ color: "#4b5563", lineHeight: 1.9, marginBottom: 16 }}>
          ランキングの上位をそのまま答えにせず、自分の条件で候補を絞る手順を
          目的別ガイドにまとめました。自治体別データはCSVでも公開しています。
        </p>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 12,
          }}
        >
          {[
            {
              href: "/guides/child-rearing-migration",
              title: "子育て世帯の移住先を絞る",
              body: "人口規模・子ども割合・20代の流入・保育施設の密度で候補を絞る手順と実データ例",
            },
            {
              href: "/guides/elderly-healthcare",
              title: "老後の医療体制で比べる",
              body: "医師数・病院・介護施設の誤解しやすい読み方を解体して比べる手順",
            },
            {
              href: "/guides/stable-finance-towns",
              title: "財政が安定した街を探す",
              body: "財政力指数など4つの信号の読み方と、条件を重ねた絞り込み例",
            },
            {
              href: "/guides/relocation-costs",
              title: "移住費用で比べる",
              body: "土地価格・将来推計・支援金の確認順で、住居費の総額を比べる手順",
            },
            {
              href: "/guides/medical-access",
              title: "医療アクセスで比べる",
              body: "病院・診療所・医師数を通院のしやすさとして読み替える手順",
            },
            {
              href: "/guides/vacant-houses-land-prices",
              title: "空き家・地価で見極める",
              body: "空き家率の中身（別荘・賃貸用を含む）を解体して安く住める街を探す手順",
            },
            {
              href: "/guides/business-location-sales",
              title: "出店・自治体営業の候補を絞る",
              body: "商圏・昼夜間人口・法人動向・財政で営業先を絞る手順",
            },
            {
              href: "/guides/disaster-risk-check",
              title: "災害リスクを確認する",
              body: "標高は入口にすぎない。住所単位のハザードマップ確認手順",
            },
            {
              href: "/guides/education-childcare-systems",
              title: "教育・子育て制度で比べる",
              body: "保育施設・医療費助成・学童を公式資料で比べる確認順",
            },
            {
              href: "/guides/transport-car-dependence",
              title: "交通・車依存度で比べる",
              body: "軽自動車保有水準などの代理指標で車なし生活の可否を測る手順",
            },
            {
              href: "/data",
              title: "CSVダウンロード",
              body: "全1,741市区町村の人口・財政・医療・独自スコアを出典・対象年つきで公開",
            },
            {
              href: "/data/indicators",
              title: "指標の定義一覧",
              body: "各指標と独自スコアの計算式・出典・対象年・読み方の注意点",
            },
            {
              href: "/guides",
              title: "目的別ガイド一覧",
              body: "比較ツール・マッチング・CSVなど、道具の使い分けもあわせて紹介",
            },
          ].map((g) => (
            <a
              key={g.href}
              href={g.href}
              style={{
                display: "block",
                border: "1px solid #e5e7eb",
                borderRadius: 12,
                padding: "16px 18px",
                background: "#fff",
                textDecoration: "none",
              }}
            >
              <div style={{ fontWeight: 800, color: "#111827", marginBottom: 6 }}>
                {g.title}
              </div>
              <div style={{ fontSize: 13, color: "#4b5563", lineHeight: 1.8 }}>
                {g.body}
              </div>
            </a>
          ))}
        </div>
      </section>


      <NewArrivalsSection />

      <PurposeSection />

      <OriginalIndexSection />

      <HighlightsSection />

      <AboutSection />

      {/* 検索でよく読まれている入口(v56)。URL・タイトルは変えず、読者の問いとして
          記事・ガイドへ回遊させる。表示上位ページの検索資産を守るための導線 */}
      <section style={{ maxWidth: 1000, margin: "0 auto 40px" }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>よく調べられている問い</h2>
        <p style={{ color: "#4b5563", lineHeight: 1.9, marginBottom: 16 }}>
          検索から多く読まれているテーマです。答えの数字だけでなく、比べ方と例外まで読めます。
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 }}>
          {[
            { href: "/articles/million-cities", title: "100万人都市は日本に何市ある？", body: "100万人を超える都市と、届きそうな都市の人口の動きまで" },
            { href: "/articles/designated-cities-comparison", title: "政令指定都市を比べると何が違う？", body: "人口・面積・財政を同じ物差しで並べた比較" },
            { href: "/ranking/decrease", title: "人口が少ない自治体はどこ？", body: "人口規模の順位と、小さい自治体の読み方" },
            { href: "/guides/child-rearing-migration", title: "子育て世帯の移住先はどう絞る？", body: "条件を重ねて候補を絞る手順と実データ例" },
          ].map((g) => (
            <a key={g.href} href={g.href} style={{ display: "block", border: "1px solid #e5e7eb", borderRadius: 12, padding: "16px 18px", background: "#fff", textDecoration: "none" }}>
              <div style={{ fontWeight: 800, color: "#111827", marginBottom: 6 }}>{g.title}</div>
              <div style={{ fontSize: 13, color: "#4b5563", lineHeight: 1.8 }}>{g.body}</div>
            </a>
          ))}
        </div>
      </section>

      {/* ランキング一覧は検索資産として残すが、主役ではないため下部に置く(v56) */}
      <RankingSection />

      {/* ふるさと納税の案内(広告)。サイトの主役は独自分析と比較ツールであり、
          商品ブロックが目的に見えないよう最下部に置き、2点までの
          コンパクト表示に絞る(v60)。
          A8の枠は lib/affiliates.ts の furusato が設定されている間だけ表示される。
          楽天の返礼品ブロックは、APIキーが未設定なら何も表示されない */}
      <section style={{ maxWidth: 640, margin: "8px auto 0" }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>
          ふるさと納税を検討する方へ
        </h2>
        <p style={{ color: "#4b5563", lineHeight: 1.9, marginBottom: 4 }}>
          控除の対象年は、申し込みと入金が完了した年で決まります。
          寄付先を当サイトのデータで比べるなら
          <a href="/ranking/furusato-nozei" style={{ color: "#2563eb" }}>
            ふるさと納税の受入額ランキング
          </a>
          も参考になります。
        </p>
        <AffiliateRecommend topics={["furusato"]} />
        <RakutenGifts
          keyword="ふるさと納税 返礼品"
          heading="寄付先を決めたら、楽天ふるさと納税で返礼品を見る"
          hits={2}
          priceLabel="寄付額"
          compact
        />
      </section>
    </main>
  );
}
