import Link from "next/link";
import RepresentativeLinks from "../RepresentativeLinks";
import OverseasContext from "../OverseasContext";

import { SITE_NAME } from "@/lib/site";

const PATH = "/en/healthcare-access";

export const metadata = {
  alternates: { canonical: PATH },
  title: "Growing Old in Japan: How Far Is the Doctor? | Japan Municipal Data",
  description:
    "Japan's longevity is famous. Its geography is less discussed: 473 of 1,741 municipalities have no hospital, and in towns where over 40% of residents are elderly, the median is 2.7 doctors per 1,000 elderly residents — against 8.0 in young towns. Municipal data on where care actually is.",
  openGraph: {
    title: "Growing Old in Japan: How Far Is the Doctor?",
    description:
      "473 of Japan's 1,741 municipalities have no hospital. In the oldest towns, doctors per elderly resident run at a third of the level in young towns. The map behind the longevity story.",
    images: ["/images/og-default.png"],
  },
};

const BANDS: [string, string, string][] = [
  ["Under 25% elderly", "161", "8.0"],
  ["All municipalities", "1,741", "4.2"],
  ["40% or more elderly", "611", "2.7"],
];

const WELL_SUPPLIED: [string, string, string, string][] = [
  ["Kunimi", "Fukushima", "14.2", "49 doctors for 3,457 elderly residents"],
  ["Aki", "Kochi", "11.6", "73 doctors for 6,301 elderly residents"],
  ["Minamata", "Kumamoto", "11.3", "104 doctors for its elderly population"],
];

export default function Page() {
  return (
    <main style={{ maxWidth: 820, margin: "0 auto", padding: "32px 20px 72px" }}>
      <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 8 }}>
        <Link prefetch={false} href="/en" style={{ color: "#2563eb" }}>
          Japan Municipal Data — English
        </Link>
        {" / "}Healthcare access
      </p>
      <h1 style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.35, marginBottom: 8 }}>
        Growing Old in Japan: How Far Is the Doctor?
      </h1>
      <p style={{ fontSize: 13, color: "#9ca3af", marginBottom: 20 }}>Published December 5, 2026</p>
      <p style={lead}>
        Japan is the world&apos;s oldest country, and its longevity is
        usually told as a success story — diet, habits, universal health
        insurance. What the story leaves out is geography. Medical care in
        Japan is delivered town by town, and the towns that are ageing
        fastest are, on average, the towns with the fewest doctors per
        elderly resident. Of Japan&apos;s 1,741 municipalities,{" "}
        <strong>473 have no hospital at all</strong>. In municipalities
        where 40% or more of residents are 65 or older, the median supply
        is <strong>2.7 doctors per 1,000 elderly residents</strong> — about
        a third of the 8.0 found in young towns. This page puts the
        numbers on the map behind the longevity story.
      </p>

      <section style={card}>
        <h2 style={h2}>The mismatch, in one table</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>Municipalities by share of residents aged 65+</th>
                <th style={thR}>Count</th>
                <th style={thR}>Median doctors per 1,000 elderly residents</th>
              </tr>
            </thead>
            <tbody>
              {BANDS.map(([band, n, v]) => (
                <tr key={band}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>{band}</td>
                  <td style={tdR}>{n}</td>
                  <td style={tdR}>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ ...para, marginBottom: 0 }}>
          The pattern is not subtle. Need concentrates where supply is
          thinnest: the 611 oldest municipalities — the places where
          elderly care is the dominant local service — run at roughly a
          third of the doctor density, per elderly resident, of the
          youngest towns. Nationally there are about 343,000 doctors, but
          they are counted where they work, and they work
          disproportionately in cities.
        </p>
      </section>

      <section style={card}>
        <h2 style={h2}>&ldquo;No hospital&rdquo; does not automatically mean &ldquo;no care&rdquo;</h2>
        <p style={para}>
          A hospital, in Japanese statistics, is a facility with 20 or
          more beds. Below that line are clinics — and clinics, not
          hospitals, handle most everyday medicine in Japan. Municipal
          borders are not care boundaries either: the largest town with no
          hospital is{" "}
          <Link prefetch={false} href="/city/23232" style={link}>
            Aisai, Aichi
          </Link>{" "}
          (population 57,755 in the 2025 census, 42 doctors in clinics), which sits next to
          Nagoya, whose hospitals its residents use. A zero in the
          hospital column often just means the hub is one town over.
        </p>
        <p style={{ ...para, marginBottom: 0 }}>
          The harder cases are the remote ones. Of the 611 municipalities
          where the elderly share is 40% or more, 244 have no hospital,
          and 20 record no doctor based locally at all. For those towns,
          the relevant number is not a ratio but a distance — how far the
          nearest hub hospital is, over what roads, in what weather. That
          is the part of Japanese ageing that national averages hide.
        </p>
      </section>

      <section style={card}>
        <h2 style={h2}>It is variance, not a uniform shortage</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>Old town, well supplied</th>
                <th style={thR}>Doctors per 1,000 elderly</th>
                <th style={{ ...th, textAlign: "left" }}>Why</th>
              </tr>
            </thead>
            <tbody>
              {WELL_SUPPLIED.map(([n, p, v, why]) => (
                <tr key={n}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>
                    {n} <span style={{ color: "#6b7280", fontWeight: 400 }}>({p})</span>
                  </td>
                  <td style={tdR}>{v}</td>
                  <td style={{ ...td, textAlign: "left" }}>{why}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ ...para, marginBottom: 0 }}>
          Some old towns are well supplied — usually because a hospital
          happens to sit there and serves the whole surrounding area.{" "}
          <Link prefetch={false} href="/city/07303" style={link}>
            Kunimi, Fukushima
          </Link>{" "}
          has 7,696 residents (2025 census) and 14.2 doctors per 1,000 elderly
          residents, five times the old-town median. The lesson cuts both
          ways: in rural Japan, healthcare access is decided less by the
          prefecture you are in than by whether your specific town — or
          its neighbour — hosts the hub facility.
        </p>
      </section>

      <section style={card}>
        <h2 style={h2}>If you are thinking of living in rural Japan</h2>
        <p style={para}>
          For anyone considering a move to the Japanese countryside —
          including retirement moves — the practical checks follow
          directly from the data:
        </p>
        <p style={para}>
          1. Look at the specific town, not the region. Town-level doctor
          and hospital counts vary more within a prefecture than between
          prefectures.
          <br />
          2. Check the neighbouring hub city, not only your town. A town
          with no hospital next to a city with several is a different
          proposition from a town with no hospital an hour from the
          nearest one.
          <br />
          3. Separate clinics from hospitals. Clinics cover daily care;
          hospitals are where surgery and emergencies go. A healthy
          clinic count with no hospital nearby is a common — and
          workable — pattern, as long as the distance is understood.
        </p>
        <p style={{ ...para, marginBottom: 0 }}>
          The full town-by-town rankings, in Japanese, are the{" "}
          <Link prefetch={false} href="/ranking/doctors" style={link}>
            doctors ranking
          </Link>{" "}
          and the{" "}
          <Link prefetch={false} href="/ranking/hospital" style={link}>
            hospital ranking
          </Link>
          , and the cross-analysis of ageing and medical supply is{" "}
          <Link prefetch={false} href="/articles/aging-doctors-mismatch-analysis" style={link}>
            here
          </Link>
          .
        </p>
      </section>

      <section style={card}>
        <h2 style={h2}>Method and sources</h2>
        <p style={para}>
          Doctor counts are from Japan&apos;s 2022 national statistics of
          physicians, dentists and pharmacists (municipal dataset compiled
          by the Statistics Center, SSDSE), counted by workplace, not by
          patients&apos; residence. Hospital counts are from the Ministry
          of Health, Labour and Welfare&apos;s Survey of Medical
          Facilities (2023). Elderly population shares are from the 2025
          census. Because the sources are from different years, the ratios
          are best read as structural — a map of where supply sits
          relative to need — rather than as a live count. &ldquo;No
          doctor&rdquo; means no doctor recorded as based in the
          municipality; visiting and part-time clinics are not captured.
          None of this measures quality of care, travel time, or waiting
          lists, which no municipal statistic publishes.
        </p>
        <RepresentativeLinks current="healthcare-access" />
      </section>

      <p style={{ fontSize: 12, color: "#9ca3af" }}>
        {SITE_NAME} — data on all 1,741 Japanese municipalities, from official statistics.
      </p>
      <OverseasContext>
        <p style={{ margin: 0 }}>Japan has universal health coverage and free choice of provider, but hospitals are run by a mix of public, private and university operators, and their locations follow history as much as need. A municipality with no hospital is not a municipality with no care: clinics handle everyday medicine, and patients cross municipal boundaries freely. Read hospital counts together with distance and the age of the local population, not as a standalone access score.</p>
      </OverseasContext>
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
