import Link from "next/link";

import { SITE_NAME } from "@/lib/site";
import DataYearBadge from "@/components/DataYearBadge";

const PATH = "/en";

export const metadata = {
  alternates: { canonical: PATH },
  title: "Japan Municipal Data in English — Akiya, Tokyo Wards, Shrinking Towns, Hometown Tax | Japan Municipal Data",
  description:
    "English guides built on official data for all 1,741 Japanese municipalities: akiya (empty houses), Tokyo's 23 wards compared, the fastest-shrinking and richest towns, the furusato nozei hometown tax, 2050 population projections, and preserved historic towns the crowds haven't found.",
  openGraph: {
    title: "Japan Municipal Data — English",
    description:
      "Data-first English guides to Japan's 1,741 municipalities: akiya, Tokyo wards, shrinking towns, income, land prices and the hometown tax.",
    images: ["/images/og-default.png"],
  },
};

const ARTICLES = [
  {
    href: "/en/birth-rate-future-population",
    title: "Japan's Highest Birth Rates Won't Save Its Shrinking Towns",
    desc: "Crossing fertility rates with official 2050 projections for 1,655 municipalities: the rank correlation is only 0.20. Tokunoshima's fertility of 2.25 — Japan's highest — still shrinks to 60.8%, while Nagareyama at 1.59 grows to 120.9%. Age structure and migration, not babies per family, decide which towns keep their people.",
  },
  {
    href: "/en/akiya",
    title: "Akiya in Japan: Where the Empty Houses Really Are",
    desc: "Japan has 9 million empty homes — but the highest vacancy rates are in rich resort towns, not dying villages. A data-first guide to towns where akiya are plentiful, land is cheap, and life still works.",
  },
  {
    href: "/en/water-bills",
    title: "Why Water Bills Differ 8x Across Japan",
    desc: "The same 20 m³ of tap water costs ¥6,966 a month in Yubari, Hokkaido — and ¥869 in Ako, Hyogo. Japan's water is run town by town, and the gap maps population decline, pipe length and density. The ranking and the structural reasons behind it.",
  },
  {
    href: "/en/healthcare-access",
    title: "Growing Old in Japan: How Far Is the Doctor?",
    desc: "Japan's longevity story has a geography: 473 of 1,741 municipalities have no hospital, and in towns where over 40% of residents are elderly, the median is 2.5 doctors per 1,000 elderly residents — a third of the level in young towns. Where care actually is, in municipal data.",
  },
  {
    href: "/en/life-expectancy-income",
    title: "Do Richer Towns Live Longer in Japan?",
    desc: "Crossing life tables with taxable income for 1,712 municipalities: men's life expectancy rises with income (rank correlation 0.34) while women's barely moves (0.10). Twenty-nine low-income towns are among the longest-lived in the country, and scallop-rich Sarufutsu — 8th in income — sits below the national reference for men.",
  },
  {
    href: "/en/tokyo-wards",
    title: "Tokyo's 23 Wards, Compared",
    desc: "Tokyo's centre is 23 separate municipalities holding 9.94 million people. Population, density, ageing and income for every ward — from Setagaya's near-million residents to Minato's ¥18.1 million average income, 4.6 times Adachi's.",
  },
  {
    href: "/en/furusato-hometown-tax",
    title: "Furusato Nozei: Japan's Hometown Tax, Explained",
    desc: "Japan's hometown-tax system moved ¥1.31 trillion across 59 million donations in FY2025. How it works, which towns receive the most — and the village that takes in ¥3.06 million per resident.",
  },
  {
    href: "/en/shrinking-towns",
    title: "The Fastest-Shrinking Towns in Japan",
    desc: "Between the 2020 and 2025 censuses, 1,571 of the 1,740 municipalities covered (of 1,741; Futaba Town excluded — its 2020 census population was zero) lost people. The steepest falls — Suzu and Wajima after the Noto earthquake, Yubari at −23.5% — and the three forces behind them.",
  },
  {
    href: "/en/income-and-population",
    title: "Do Richer Towns in Japan Grow?",
    desc: "Taxable income per taxpayer × population change across 1,740 of Japan's 1,741 municipalities (Futaba Town excluded — its 2020 census population was zero): correlation 0.40, and 72.8% of the towns that grew are in the top income quarter. But a rich town hall, rich residents and a growing town are three different things — Tobishima proves it.",
  },
  {
    href: "/en/foreign-residents",
    title: "Foreign Residents Are Quietly Slowing Japan's Population Decline",
    desc: "Across 1,740 of Japan's 1,741 municipalities (Futaba Town excluded — its 2020 census population was zero), the quarter with the most foreign residents lost 3.9% of its people in five years; the quarter with the fewest lost 8.6%. The mechanism is not arrivals but age structure — a census cross-analysis with the exceptions kept in.",
  },
];

export default function Page() {
  return (
    <main style={{ maxWidth: 820, margin: "0 auto", padding: "32px 20px 72px" }}>
      <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 8 }}>
        <Link prefetch={false} href="/" style={{ color: "#2563eb" }}>
          {SITE_NAME} (Japanese)
        </Link>
      </p>
      <h1 style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.35, marginBottom: 16 }}>
        Japan, town by town — in data
      </h1>
      <p style={{ fontSize: 17, lineHeight: 1.9, color: "#374151", marginBottom: 28 }}>
        We publish official statistics for all <strong>1,741 Japanese
        municipalities</strong> — population, ageing, finances, land prices,
        vacant homes. Most of the site is in Japanese; these English guides
        are where we put the data to work on the questions international
        readers actually ask.
      </p>

      <DataYearBadge
        lang="en"
        dataYear="Population: 2025 census; other indicators vary by guide and are stated on each page"
        source="Official statistics (MIC and others)"
      />

      {/* Representative guides only (v52): the 10 flagship English pages.
          The remaining 22 shorter guides are not listed here. */}
      <h2 style={{ fontSize: 24, fontWeight: 800, margin: "0 0 16px" }}>
        Start with these ten guides
      </h2>
      {ARTICLES.map((a) => (
        <section key={a.href} style={card}>
          <h3 style={{ fontSize: 21, fontWeight: 800, margin: "0 0 8px", lineHeight: 1.45 }}>
            <Link prefetch={false} href={a.href} style={{ color: "#111827", textDecoration: "none" }}>
              {a.title}
            </Link>
          </h3>
          <p style={{ fontSize: 15.5, lineHeight: 1.85, color: "#374151", margin: "0 0 10px" }}>{a.desc}</p>
          <Link prefetch={false} href={a.href} style={{ color: "#2563eb", fontSize: 15 }}>
            Read the guide →
          </Link>
        </section>
      ))}

      {/* v52: the remaining 22 shorter guides are noindex and are no longer
          listed or linked from this index, so English entry points
          concentrate on the ten representative guides above. The shorter
          guides remain reachable at their direct URLs and from contextual
          links inside related shorter guides. */}
      <section style={card}>
        <h2 style={{ fontSize: 21, fontWeight: 800, margin: "0 0 8px" }}>The full data (in Japanese)</h2>
        <p style={{ fontSize: 15.5, lineHeight: 1.85, color: "#374151", margin: "0 0 10px" }}>
          Rankings for every municipality — population, land prices, vacancy
          rates, ageing, income and more — are published in Japanese. The
          tables themselves are readable without Japanese: start from the{" "}
          <Link prefetch={false} href="/ranking/population" style={{ color: "#2563eb", textDecoration: "underline" }}>
            population ranking
          </Link>{" "}
          or the{" "}
          <Link prefetch={false} href="/ranking" style={{ color: "#2563eb", textDecoration: "underline" }}>
            ranking index
          </Link>
          .
        </p>
      </section>

      <p style={{ fontSize: 12, color: "#9ca3af" }}>
        {SITE_NAME} — data on all 1,741 Japanese municipalities, from official statistics.
      </p>
    </main>
  );
}

const card: React.CSSProperties = { background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: "20px 22px 16px", marginBottom: 20 };
