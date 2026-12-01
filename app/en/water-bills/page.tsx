import Link from "next/link";

import { SITE_NAME } from "@/lib/site";

const PATH = "/en/water-bills";

export const metadata = {
  alternates: { canonical: PATH },
  title: "Why Water Bills Differ 8x Across Japan: Yubari ¥6,966 vs Ako ¥869 | Japan Municipal Data",
  description:
    "The same 20 cubic metres of tap water costs ¥6,966 a month in Yubari, Hokkaido — and ¥869 in Ako, Hyogo. Japan's water is run town by town, and the gap is a map of population decline, pipe length and density. The full ranking and the structural reasons behind it.",
  openGraph: {
    title: "Why Water Bills Differ 8x Across Japan",
    description:
      "Yubari charges ¥6,966 a month for 20 m³ of water; Ako charges ¥869. How municipal water finance turns shrinking populations into expensive pipes.",
    images: ["/images/og-default.png"],
  },
};

const TOP: [string, string, string, string][] = [
  ["Yubari", "Hokkaido", "¥6,966", "5,610"],
  ["Rausu", "Hokkaido", "¥6,950", "4,024"],
  ["Yuni", "Hokkaido", "¥6,939", "2,731"],
];
const CHEAPEST: [string, string, string, string] = ["Ako", "Hyogo", "¥869", "42,701"];
const AVERAGE = "¥3,402";

const PREFS: [string, string][] = [
  ["Aomori", "¥4,549"],
  ["Hokkaido", "¥4,495"],
  ["Miyagi", "¥4,363"],
  ["Yamagata", "¥4,296"],
  ["Ibaraki", "¥4,092"],
];

export default function Page() {
  return (
    <main style={{ maxWidth: 820, margin: "0 auto", padding: "32px 20px 72px" }}>
      <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 8 }}>
        <Link prefetch={false} href="/en" style={{ color: "#2563eb" }}>
          Japan Municipal Data — English
        </Link>
        {" / "}Water bills
      </p>
      <h1 style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.35, marginBottom: 8 }}>
        Why Water Bills Differ 8x Across Japan
      </h1>
      <p style={{ fontSize: 13, color: "#9ca3af", marginBottom: 20 }}>Published November 30, 2026</p>
      <p style={lead}>
        Turn on a tap anywhere in Japan and the water is safe, clean and
        cheap by world standards. But it is not priced nationally. Almost
        every municipality runs its own water utility and sets its own
        tariff — and for the same 20 cubic metres a month (a typical
        three-person household), the most expensive town charges{" "}
        <strong>¥6,966</strong> (about $45) while the cheapest charges{" "}
        <strong>¥869</strong> (about $5.60). An eightfold gap, for the same
        water, in the same country. Here is the ranking — and the
        demographic machinery underneath it.
      </p>

      <section style={card}>
        <h2 style={h2}>The extremes: Hokkaido at the top, Ako at the bottom</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>Town</th>
                <th style={thR}>Monthly charge (20 m³)</th>
                <th style={thR}>Population (2025)</th>
              </tr>
            </thead>
            <tbody>
              {TOP.map(([n, p, fee, pop]) => (
                <tr key={n}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>
                    {n} <span style={{ color: "#6b7280", fontWeight: 400 }}>({p})</span>
                  </td>
                  <td style={tdR}>{fee}</td>
                  <td style={tdR}>{pop}</td>
                </tr>
              ))}
              <tr>
                <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>
                  {CHEAPEST[0]}{" "}
                  <span style={{ color: "#6b7280", fontWeight: 400 }}>({CHEAPEST[1]}) — cheapest</span>
                </td>
                <td style={tdR}>{CHEAPEST[2]}</td>
                <td style={tdR}>{CHEAPEST[3]}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p style={{ ...para, marginBottom: 0 }}>
          The national average across 1,213 utilities is {AVERAGE}. All
          three of the most expensive towns are in Hokkaido, Japan&apos;s
          northern island — and all three have fewer than 6,000 residents.
          The pattern holds at prefecture level too: the highest average
          charges are Aomori ({PREFS[0][1]}), Hokkaido ({PREFS[1][1]}),
          Miyagi ({PREFS[2][1]}), Yamagata ({PREFS[3][1]}) and Ibaraki (
          {PREFS[4][1]}). Northern utilities maintain long pipe networks
          across wide, cold territory, where freeze protection and sheer
          distance push up the cost of every litre delivered.
        </p>
      </section>

      <section style={card}>
        <h2 style={h2}>A water bill is a pipe bill, divided by households</h2>
        <p style={para}>
          Japanese water utilities are expected to pay for themselves:
          treatment plants, pumping stations and pipes are funded from
          tariffs, not general taxation. So a water bill is really the
          cost of a fixed pipe network divided by the number of households
          connected to it. That single fact explains most of the ranking.
        </p>
        <p style={para}>
          Cross-referencing the tariff table with census and fiscal data
          makes the mechanism visible. Yubari, Rausu and Yuni lost 23.5%,
          14.8% and 10.3% of their population respectively between the
          2020 and 2025 censuses — against a national decline of 2.5%.
          Their population densities are 7.4, 10.1 and 35.0 people per
          km²; Ako, the cheapest town, has 336.6. Their fiscal strength
          indices (0.19–0.23) are less than half the national average of
          0.49, leaving little room to subsidise tariffs from town funds.
          Ako, by contrast, still has 42,701 residents packed at urban
          density and an above-average fiscal index of 0.66. The water is
          the same; the arithmetic of the network is not.
        </p>
        <p style={{ ...para, marginBottom: 0 }}>
          Yubari is the extreme case. A former coal city that once held
          around 120,000 people, it now has 5,610 residents — yet the pipe
          network was built for the boom years. The city&apos;s water
          department explains that the terrain is mountainous, so water
          must be pumped uphill through a chain of facilities, along more
          than 200 km of mains. Yubari is also Japan&apos;s only
          municipality under a national fiscal reconstruction plan, which
          constrains pipe renewal spending — though the network&apos;s
          ageing rate is around the national average, because the city
          renewed pipes while it still had money. A shrinking town, a
          fixed network, a tariff that must cover the difference: that is
          the whole story in one city.
        </p>
      </section>

      <section style={card}>
        <h2 style={h2}>Why this matters beyond the ranking</h2>
        <p style={para}>
          Water is the first infrastructure where population decline turns
          into a per-household cost spiral: fewer users, the same pipes,
          higher bills — which can itself push residents away. Hundreds of
          Japanese municipalities face a milder version of Yubari&apos;s
          equation, and tariff rises have been spreading across the
          country as post-war pipes reach replacement age. The 8x gap is
          therefore less a curiosity than a preview — a map of where the
          economics of local infrastructure get hard first.
        </p>
        <p style={{ ...para, marginBottom: 0 }}>
          A fairness note: a high tariff is not evidence of a badly run
          utility. It mostly reflects geography and demography — network
          length per household, terrain, and how fast the customer base is
          shrinking. And a low tariff is not a guarantee either: a cheap
          town that defers pipe renewal is borrowing from its future
          bills. The honest reading of the ranking is structural, not
          moral.
        </p>
      </section>

      <section style={card}>
        <h2 style={h2}>Method and sources</h2>
        <p style={para}>
          Tariffs are from the Japan Water Works Association&apos;s
          national tariff table as of April 1, 2025 (1,213 utilities;
          household use, 13 mm meter, 20 m³ per month, tax included).
          Prefecture averages are the association&apos;s published figures
          for the same date, excluding small-scale systems serving 5,000
          people or fewer. Population and ageing figures are from the
          2025 census; fiscal strength indices are compiled from the
          Ministry of Internal Affairs&apos; local finance survey.
          Dollar figures use roughly ¥155 to the dollar. Tariffs change —
          for a specific town, check its official tariff page. The full
          analysis, in Japanese, is{" "}
          <Link prefetch={false} href="/articles/water-rate-gap-analysis" style={link}>
            here
          </Link>
          , with town profiles for{" "}
          <Link prefetch={false} href="/city/01209" style={link}>
            Yubari
          </Link>{" "}
          and{" "}
          <Link prefetch={false} href="/city/28212" style={link}>
            Ako
          </Link>
          .
        </p>
        <p style={{ ...para, marginBottom: 0 }}>
          More in English:{" "}
          <Link prefetch={false} href="/en/fiscal-health" style={link}>
            Fiscal strength: the towns that fund themselves
          </Link>
          {" · "}
          <Link prefetch={false} href="/en/shrinking-towns" style={link}>
            Japan&apos;s fastest-shrinking towns
          </Link>
          {" · "}
          <Link prefetch={false} href="/en/emptiest-places" style={link}>
            Japan&apos;s emptiest places
          </Link>
          {" · "}
          <Link prefetch={false} href="/en/oldest-towns" style={link}>
            Japan&apos;s oldest towns
          </Link>
        </p>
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
