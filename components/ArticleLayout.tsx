import Link from "next/link";
import DataAsOf from "@/components/DataAsOf";
import ArticleTags from "@/components/ArticleTags";
import PublishedDate from "@/components/PublishedDate";
import AuthorByline from "@/components/AuthorByline";
import Breadcrumbs from "@/components/Breadcrumbs";
import AdSense from "@/components/AdSense";
import ReaderSolution from "@/components/ReaderSolution";
import AffiliateRecommend from "@/components/AffiliateRecommend";
import ReportsCTA from "@/components/ReportsCTA";
import CrossInsight from "@/components/CrossInsight";
import LatestArticles from "@/components/LatestArticles";
import ShareButtons from "@/components/ShareButtons";
import JsonLd from "@/components/JsonLd";
import meta from "@/data/meta.json";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import type { TagKey } from "@/lib/articleTags";

type TopItem = {
rank: number;
name: string;
value: string;
};

export default function ArticleLayout({
title,
summary,
heroLabel,
heroValue,
top3,
children,
rankingLink,
tags,
publishedAt,
updatedAt,
path,
dataNote,
}: {
title: string;
summary: string;
heroLabel: string;
heroValue: string;
top3: TopItem[];
children: React.ReactNode;
rankingLink: string;
tags?: TagKey[];
publishedAt?: string;
/** 内容を加筆・修正した日(公開日より後の場合だけ「最終更新」として表示する) */
updatedAt?: string;
/** 記事のURLパス(例: "/articles/million-cities")。
 *  渡すと Article 構造化データに mainEntityOfPage / url を含める。 */
path?: string;
/** e-Stat 以外のデータが中心の記事で、「データ更新日(e-Stat…)」の代わりに出す文 */
dataNote?: string;
}) {
return ( <main style={container}> {tags && <ArticleTags tags={tags} />}

  {path && (
    <Breadcrumbs
      items={[
        { name: "記事一覧", href: "/articles" },
        { name: title },
      ]}
    />
  )}

  <h1 style={titleStyle}>
{title} </h1>


  <p style={summaryStyle}>
    {summary}
  </p>

  {publishedAt && <PublishedDate date={publishedAt} />}
  {publishedAt && updatedAt && updatedAt > publishedAt && (
    <p style={{ fontSize: 13, color: "#9ca3af", marginTop: -10, marginBottom: 8 }}>
      最終更新：
      {(() => {
        const d = new Date(updatedAt);
        return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
      })()}
    </p>
  )}
  <DataAsOf text={dataNote} />

  {publishedAt && (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "Article",
        headline: title,
        description: summary,
        datePublished: publishedAt,
        // 更新日は、公開日より前にならないようにする(サイト全体のデータ更新日が、公開日より古い場合があるため)
        dateModified: [publishedAt, meta.updatedAt].filter((v): v is string => Boolean(v)).sort().pop(),
        ...(path
          ? {
              mainEntityOfPage: {
                "@type": "WebPage",
                "@id": `${SITE_URL}${path}`,
              },
            }
          : {}),
        author: {
          "@type": "Person",
          name: `${SITE_NAME} 運営者`,
          url: `${SITE_URL}/about`,
        },
        publisher: {
          "@type": "Organization",
          name: SITE_NAME,
          url: SITE_URL,
        },
      }}
    />
  )}

  <div style={hero}>
    <div style={heroLabelStyle}>
      {heroLabel}
    </div>

    <div style={heroValueStyle}>
      {heroValue}
    </div>
  </div>

  <h2>
    {top3[0] ? `${top3[0].name}を筆頭とする上位3つ` : "上位3つ"}
  </h2>

  <div style={topGrid}>
    {top3.map((item) => (
      <div
        key={item.rank}
        style={item.rank === 1 ? { ...topCard, borderTopColor: "var(--ochre)" } : topCard}
      >
        <div style={item.rank === 1 ? { ...rankStyle, fontSize: 20 } : rankStyle}>
          ( {String(item.rank).padStart(2, "0")} )
        </div>

        <div style={nameStyle}>
          {item.name}
        </div>

        <div style={valueStyle}>
          {item.value}
        </div>
      </div>
    ))}
  </div>

  <div>
    <div className="article-body">
      {children}
    </div>
  </div>

  {path && <CrossInsight slug={path.replace(/^\/articles\//, "").replace(/\/$/, "")} />}

  {path && <ReaderSolution slug={path.replace(/^\/articles\//, "").replace(/\/$/, "")} />}

  {/* 悩みに合うアフィリエイト枠(ASPのコードを lib/affiliates.ts に貼ったトピックだけ表示される) */}
  {path && <AffiliateRecommend slug={path.replace(/^\/articles\//, "").replace(/\/$/, "")} />}

  {/* 財政クラスタの記事だけ、自治体調査レポート(/reports)への案内を出す */}
  {path && <ReportsCTA slug={path.replace(/^\/articles\//, "").replace(/\/$/, "")} />}

  <AdSense />

  <ShareButtons title={title} />

  <AuthorByline />

  <Link prefetch={false}
    href={rankingLink}
    style={button}
  >
    ランキングを見る →
  </Link>

  <section
    style={{
      marginTop: 40,
      padding: "16px 20px",
      background: "var(--surface)",
      border: "1px solid var(--line)",
      fontSize: 14,
      lineHeight: 1.9,
    }}
  >
    「{title}」の数字・出典に誤りを見つけた場合や、実際に活用した場合は、
    <Link prefetch={false} href="/guides/corrections" style={{ color: "var(--indigo)", fontWeight: 700 }}>
      訂正・活用報告の窓口
    </Link>
    からお知らせください。確認できた訂正はこの記事に反映し、履歴に残します。
  </section>

  <LatestArticles currentPath={path} />
</main>


);
}

const container: React.CSSProperties = {
maxWidth: 1000,
margin: "0 auto",
padding: 24,
};

const titleStyle: React.CSSProperties = {
fontSize: 32,
fontWeight: 700,
lineHeight: 1.5,
marginBottom: 10,
};

const summaryStyle: React.CSSProperties = {
color: "var(--muted)",
marginBottom: 24,
maxWidth: "34em",
lineHeight: 1.9,
};

const hero: React.CSSProperties = {
background: "var(--surface)",
color: "var(--ink)",
padding: "22px 26px",
border: "1px solid var(--line)",
borderLeft: "4px solid var(--ochre)",
textAlign: "left",
marginBottom: 30,
};

const heroLabelStyle: React.CSSProperties = {
fontSize: 14,
color: "var(--muted)",
marginBottom: 6,
};

const heroValueStyle: React.CSSProperties = {
fontSize: 42,
fontWeight: 800,
fontFamily: "var(--font-numeric)",
fontVariantNumeric: "tabular-nums",
};

const topGrid: React.CSSProperties = {
display: "grid",
gridTemplateColumns:
"repeat(auto-fit,minmax(250px,1fr))",
gap: 16,
marginBottom: 30,
};

const topCard: React.CSSProperties = {
background: "var(--surface)",
border: "1px solid var(--line)",
borderTop: "3px solid var(--indigo)",
padding: 20,
};

const rankStyle: React.CSSProperties = {
color: "var(--ochre)",
fontWeight: 700,
fontFamily: "var(--font-numeric)",
fontVariantNumeric: "tabular-nums",
fontSize: 15,
};

const nameStyle: React.CSSProperties = {
marginTop: 8,
fontWeight: 700,
};

const valueStyle: React.CSSProperties = {
marginTop: 8,
fontSize: 22,
fontWeight: 700,
fontVariantNumeric: "tabular-nums",
};

const button: React.CSSProperties = {
display: "inline-block",
marginTop: 24,
padding: "12px 20px",
background: "var(--indigo)",
color: "white",
textDecoration: "none",
fontWeight: 700,
};
