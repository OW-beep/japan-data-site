import Link from "next/link";
import RepresentativeLinks from "../RepresentativeLinks";
import DataYearBadge from "@/components/DataYearBadge";

import { SITE_NAME } from "@/lib/site";

const PATH = "/en/municipal-savings";

export const metadata = {
  alternates: { canonical: PATH },
  // v50: English pages are narrowed to 10 flagship guides for indexing
  // (niche fiscal-fund topic); this page stays reachable from /en with follow.
  robots: { index: false, follow: true },
  title: "Japan's Municipal Savings: ¥20.8 Million per Resident in Futaba | Japan Municipal Data",
  description:
    "Every Japanese municipality keeps a fiscal adjustment fund — savings for disasters and revenue shocks. Divided by population, the leader is Futaba in Fukushima, 211 residents in the 2025 census, at ¥20.78 million per resident; second is Aogashima, a volcanic island village of 168 people, at ¥7.13 million. But the ranking is not about wealth: fiscally weak towns save the most per resident. The full cross-analysis of all 1,741 municipalities.",
  openGraph: {
    title: "Japan's Municipal Savings, per Resident",
    description:
      "Futaba holds ¥20.78 million of municipal savings per resident and Aogashima ¥7.13 million — yet Aogashima's total fund ranks only 1,277th of 1,741 municipalities. Why small, fiscally weak towns top Japan's savings table.",
    images: ["/images/og-default.png"],
  },
};

const TOP: [string, string, string, string, string][] = [
  ["Futaba", "Fukushima", "¥20,777,251", "¥4.38 billion", "211"],
  ["Aogashima", "Tokyo", "¥7,130,952", "¥1.20 billion", "168"],
  ["Okuma", "Fukushima", "¥6,302,022", "¥9.66 billion", "1,533"],
  ["Kamikitayama", "Nara", "¥4,160,000", "¥1.56 billion", "375"],
  ["Mikurajima", "Tokyo", "¥3,904,762", "¥1.15 billion", "294"],
];

const TIERS: [string, string][] = [
  ["Under 1,000 residents", "¥1,169,643"],
  ["1,000–5,000", "¥368,691"],
  ["5,000–10,000", "¥167,244"],
  ["10,000–50,000", "¥86,861"],
  ["50,000–100,000", "¥51,032"],
  ["100,000–500,000", "¥33,808"],
  ["Over 500,000", "¥23,367"],
];

export default function Page() {
  return (
    <main style={{ maxWidth: 820, margin: "0 auto", padding: "32px 20px 72px" }}>
      <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 8 }}>
        <Link prefetch={false} href="/en" style={{ color: "#2563eb" }}>
          Japan Municipal Data — English
        </Link>
        {" / "}Municipal savings
      </p>
      <h1 style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.35, marginBottom: 8 }}>
        ¥20.8 Million of Savings per Resident — in a Town of 211 People
      </h1>
      <p style={{ fontSize: 13, color: "#9ca3af", marginBottom: 20 }}>Published December 2, 2026</p>
      <DataYearBadge
        lang="en"
        dataYear="Fund balances at FY2024 year-end (March 2025); population from the 2025 census"
        source="MIC fund balance tables"
        fetchedAt="2026-12-17"
        revisedAt="2026-12-17"
      />
      <p style={lead}>
        Every Japanese municipality keeps a fiscal adjustment fund — a
        savings account, with no fixed purpose, held against disasters and
        sudden drops in tax revenue. Add up all 1,741 municipalities and the total
        is ¥6.6 trillion (about $43 billion). Divide each town&apos;s fund by
        its population and the ranking turns upside down: the leader is{" "}
        <strong>Futaba</strong> in Fukushima, with 211 residents in the 2025
        census and <strong>¥20,777,251</strong> of savings per resident —
        386 times the national average of ¥53,778. Second is Aogashima, a
        village of 168 people living inside a volcanic caldera south of
        Tokyo, at ¥7,130,952. And the towns at the top are not the rich ones.
      </p>

      <section style={card}>
        <h2 style={h2}>The top of the table: islands, mountain villages, Fukushima</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>Municipality</th>
                <th style={thR}>Savings per resident</th>
                <th style={thR}>Fund total</th>
                <th style={thR}>Population (2025)</th>
              </tr>
            </thead>
            <tbody>
              {TOP.map(([n, p, per, tot, pop]) => (
                <tr key={n}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>
                    {n} <span style={{ color: "#6b7280", fontWeight: 400 }}>({p})</span>
                  </td>
                  <td style={tdR}>{per}</td>
                  <td style={tdR}>{tot}</td>
                  <td style={tdR}>{pop}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ ...para, marginBottom: 0 }}>
          Nine of the top ten have fewer than 1,500 residents: towns in
          Fukushima (Futaba, Okuma, Katsurao, Iitate), island
          villages in Tokyo&apos;s Izu chain (Aogashima, Mikurajima,
          Toshima), and mountain villages in Nara (Kamikitayama, Nosegawa).
          Fukushima&apos;s presence is structural, not a sign of surplus:
          reconstruction money has accumulated in these towns&apos; funds
          while their census populations — Okuma hosts the Fukushima Daiichi
          nuclear plant and is still rebuilding its resident base — remain
          far below pre-disaster levels. The median municipality holds
          ¥96,591 per resident, notably more than the population-weighted
          average of ¥53,778, because big cities pull the average down.
        </p>
      </section>

      <section style={card}>
        <h2 style={h2}>It is the denominator: savings follow town size, not wealth</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>Population band</th>
                <th style={thR}>Median savings per resident</th>
              </tr>
            </thead>
            <tbody>
              {TIERS.map(([band, med]) => (
                <tr key={band}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>{band}</td>
                  <td style={tdR}>{med}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={para}>
          The correlation between savings per resident and population (both
          in logarithms) is −0.82 — about as strong as social statistics
          get. A village under 1,000 people has a median of ¥1.17 million
          per resident; a city over 500,000 has ¥23,367, a 50-fold gap.
          Aogashima makes the point cleanly: its fund of about ¥1.2 billion
          ranks only 1,277th of the 1,741 municipalities in absolute terms. It
          sits second in the per-resident table purely because 168 is the smallest
          municipal population in Japan. For a tiny village, though, that
          arithmetic is real policy: a fund of a few hundred million yen is
          the difference between coping with a landslide or a failed
          harvest and not coping.
        </p>
        <p style={{ ...para, marginBottom: 0 }}>
          Big cities sit at the other end. Kawasaki, a city of 1.56 million
          with an above-average fiscal strength index of 1.02, holds the
          least per resident: ¥3,759. Yokohama holds ¥12,349 per resident
          on a fund of ¥46.3 billion. The exception is Osaka, whose fund of
          ¥286.9 billion is the largest of any municipality in Japan and
          works out to ¥102,286 per resident — the most among the 20
          designated big cities. Even among metropolises, saving habits
          differ.
        </p>
      </section>

      <section style={card}>
        <h2 style={h2}>The inversion: fiscally weak towns save the most</h2>
        <p style={para}>
          The natural guess — rich towns save more — is backwards. Split
          municipalities into four bands by fiscal strength index (own tax
          revenue relative to standard spending needs), and the weakest
          band&apos;s median savings per resident is ¥311,973, against
          ¥42,722 for the strongest band: a 7.3-fold gap in the
          &quot;wrong&quot; direction (correlation −0.56). Fourteen of the
          top twenty savers have a fiscal strength index under 0.3. Towns
          with thin tax bases depend on transfers from the national
          government, and prudence — plus a small denominator — turns those
          transfers into thick per-resident buffers.
        </p>
        <p style={{ ...para, marginBottom: 0 }}>
          The exceptions prove the rule. The high savers that are also
          fiscally strong — Okuma (index 1.46), Tomari in Hokkaido (1.49),
          Kariwa in Niigata (1.36), Onagawa in Miyagi (0.97) — are all host
          municipalities of nuclear power plants, where plant-related taxes
          lift both revenue and savings at once. And savings do not simply
          follow donation income either: the correlation with furusato
          nozei (hometown tax) receipts per resident is only +0.30.
          Shiranuka, one of Japan&apos;s top donation earners, holds a
          middling ¥98,894 per resident — donations are spent on gifts and
          local projects, not banked.
        </p>
      </section>

      <section style={card}>
        <h2 style={h2}>How to read a town&apos;s savings</h2>
        <p style={para}>
          Three rules of thumb come out of the data. First, per-resident
          savings measure smallness and caution, not prosperity — read them
          alongside the fiscal strength index and population trend, never
          alone. Second, totals and per-resident figures tell opposite
          stories: Aogashima is second per resident and 1,277th in total;
          Osaka is first in total and middling per resident. Third, a large
          fund is not idle money by definition: for the Fukushima towns it
          is reconstruction finance in waiting, and for small villages it
          is the only realistic insurance against a single bad year.
        </p>
        <p style={{ ...para, marginBottom: 0 }}>
          A fairness note, as always on this site: a small fund is not
          evidence of a badly run town, and a large one is not a trophy.
          The ranking shows where a municipality stands — its scale, its
          revenue structure, its history — not how well it is governed.
        </p>
      </section>

      <section style={card}>
        <h2 style={h2}>Method and sources</h2>
        <p style={para}>
          Fund balances are the fiscal adjustment fund (fiscal-year-end
          FY2024, i.e. March 2025) from the Ministry of Internal Affairs
          and Communications&apos; published fund balance tables for
          municipalities; redemption and special-purpose funds are
          excluded. Population is the 2025 census. Per-resident figures,
          medians and correlations were computed by this site across all
          1,741 of Japan&apos;s municipalities (the original fund table was
          re-retrieved on December 17, 2026, to verify coverage; an earlier
          version of this analysis excluded Futaba, whose 2020 census
          population was zero); designated
          cities are counted whole, and Tokyo&apos;s 23 wards individually.
          Fiscal strength indices are compiled from the ministry&apos;s
          local finance survey; hometown-tax receipts are from the
          ministry&apos;s FY2025 survey. Dollar figures use roughly ¥155 to
          the dollar. The full analysis, in Japanese, is{" "}
          <Link prefetch={false} href="/articles/fund-per-capita-analysis" style={link}>
            here
          </Link>
          , with town profiles for{" "}
          <Link prefetch={false} href="/city/13402" style={link}>
            Aogashima
          </Link>{" "}
          and{" "}
          <Link prefetch={false} href="/city/07545" style={link}>
            Okuma
          </Link>
          .
        </p>
        <RepresentativeLinks current="municipal-savings" />
      </section>

      <p style={{ fontSize: 12, color: "#9ca3af" }}>
        {SITE_NAME} — data on all 1,741 Japanese municipalities, from official statistics.
      </p>
    </main>
  );
}

const lead: React.CSSProperties = { fontSize: 17, lineHeight: 1.9, color: "#374151", marginBottom: 28 };
const card: React.CSSProperties = { background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: "20px 22px 8px", marginBottom: 20 };
const h2: React.CSSProperties = { fontSize: 22, fontWeight: 800, margin: "0 0 12px", lineHeight: 1.45 };
const para: React.CSSProperties = { fontSize: 15.5, lineHeight: 1.9, color: "#374151" };
const tbl: React.CSSProperties = { width: "100%", borderCollapse: "collapse", fontSize: 14, margin: "8px 0 14px" };
const th: React.CSSProperties = { padding: "8px 10px", borderBottom: "2px solid #e5e7eb", textAlign: "center", whiteSpace: "nowrap" };
const thR: React.CSSProperties = { ...th, textAlign: "right" };
const td: React.CSSProperties = { padding: "8px 10px", borderBottom: "1px solid #f3f4f6", textAlign: "center" };
const tdR: React.CSSProperties = { ...td, textAlign: "right", fontVariantNumeric: "tabular-nums" };
const link: React.CSSProperties = { color: "#2563eb", textDecoration: "underline" };
