import Link from "next/link";
import RepresentativeLinks from "../RepresentativeLinks";

import { SITE_NAME } from "@/lib/site";
import {
  getLifeExpectancyNational,
  getLifeExpectancyPrefectures,
  getLifeExpectancyUnits,
} from "@/lib/lifeExpectancy";

const PATH = "/en/life-expectancy";

export const metadata = {
  alternates: { canonical: PATH },
  robots: { index: false, follow: true },
  title: `Where Do People Live Longest in Japan? Life Expectancy by Municipality | ${SITE_NAME}`,
  description:
    "Japan's famous longevity, measured town by town. In the Ministry of Health's 2020 municipal life tables, Aso Ward in Kawasaki tops both sexes (women 89.2, men 84.0) across all 1,887 municipalities — and the spread between towns is far wider for men than for women.",
  openGraph: {
    title: "Where Do People Live Longest in Japan?",
    description:
      "Life expectancy for all 1,887 Japanese municipalities: Aso Ward, Kawasaki leads both sexes. The municipal map behind Japan's longevity.",
    images: ["/images/og-default.png"],
  },
};

/** 上位に顔を出す単位の英語表記(市区町村コード→英語名) */
const ROMAJI: Record<string, string> = {
  "14137": "Aso Ward, Kawasaki",
  "20403": "Takamori Town",
  "25206": "Kusatsu City",
  "43443": "Mashiki Town",
  "13112": "Setagaya Ward, Tokyo",
  "13210": "Koganei City",
  "28206": "Ashiya City",
  "14117": "Aoba Ward, Yokohama",
  "19430": "Fujikawaguchiko Town",
  "20209": "Ina City",
  "20388": "Miyada Village",
  "23230": "Nisshin City",
  "14118": "Tsuzuki Ward, Yokohama",
  "14204": "Kamakura City",
  "20363": "Hara Village",
  "20416": "Toyooka Village",
  "26214": "Kizugawa City",
  "27122": "Nishinari Ward, Osaka",
};

const PREF_ROMAJI: Record<string, string> = {
  北海道: "Hokkaido", 青森県: "Aomori", 岩手県: "Iwate", 宮城県: "Miyagi",
  秋田県: "Akita", 山形県: "Yamagata", 福島県: "Fukushima", 茨城県: "Ibaraki",
  栃木県: "Tochigi", 群馬県: "Gunma", 埼玉県: "Saitama", 千葉県: "Chiba",
  東京都: "Tokyo", 神奈川県: "Kanagawa", 新潟県: "Niigata", 富山県: "Toyama",
  石川県: "Ishikawa", 福井県: "Fukui", 山梨県: "Yamanashi", 長野県: "Nagano",
  岐阜県: "Gifu", 静岡県: "Shizuoka", 愛知県: "Aichi", 三重県: "Mie",
  滋賀県: "Shiga", 京都府: "Kyoto", 大阪府: "Osaka", 兵庫県: "Hyogo",
  奈良県: "Nara", 和歌山県: "Wakayama", 鳥取県: "Tottori", 島根県: "Shimane",
  岡山県: "Okayama", 広島県: "Hiroshima", 山口県: "Yamaguchi", 徳島県: "Tokushima",
  香川県: "Kagawa", 愛媛県: "Ehime", 高知県: "Kochi", 福岡県: "Fukuoka",
  佐賀県: "Saga", 長崎県: "Nagasaki", 熊本県: "Kumamoto", 大分県: "Oita",
  宮崎県: "Miyazaki", 鹿児島県: "Kagoshima", 沖縄県: "Okinawa",
};

export default function Page() {
  const units = getLifeExpectancyUnits();
  const national = getLifeExpectancyNational();
  const byFemale = [...units].sort((a, b) => b.female - a.female);
  const byMale = [...units].sort((a, b) => b.male - a.male);
  const topF = byFemale.slice(0, 10);
  const topM = byMale.slice(0, 10);
  const lowF = byFemale[byFemale.length - 1];
  const lowM = byMale[byMale.length - 1];
  const prefs = [...getLifeExpectancyPrefectures()].sort(
    (a, b) => b.female - a.female
  );
  const topPrefs = prefs.slice(0, 5);

  const name = (code: string, fallback: string) => ROMAJI[code] ?? fallback;

  return (
    <main style={{ maxWidth: 820, margin: "0 auto", padding: "32px 20px 72px" }}>
      <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 8 }}>
        <Link prefetch={false} href="/en" style={{ color: "#2563eb" }}>
          Japan Municipal Data — English
        </Link>
        {" / "}Life expectancy
      </p>
      <h1 style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.35, marginBottom: 8 }}>
        Where Do People Live Longest in Japan?
      </h1>
      <p style={{ fontSize: 13, color: "#9ca3af", marginBottom: 20 }}>Published December 9, 2026</p>
      <p style={lead}>
        Japan&apos;s longevity is usually quoted as two national numbers —
        in the reference values of the 2020 municipal life tables,{" "}
        <strong>87.6 years for women and 81.5 for men</strong>. But the
        Ministry of Health, Labour and Welfare also publishes life
        expectancy for every one of Japan&apos;s{" "}
        <strong>1,887 municipalities</strong> (including the wards of the
        largest cities), and the local picture is more interesting than the
        average. One suburban ward — <strong>Aso Ward in Kawasaki</strong>,
        a commuter district of large housing developments southwest of
        Tokyo — ranks first for <em>both</em> sexes: 89.2 years for women,
        84.0 for men. And the gap between the longest-lived and
        shortest-lived municipalities is far wider for men (10.8 years)
        than for women (4.3 years).
      </p>

      <section style={card}>
        <h2 style={h2}>The ten longest-lived municipalities — women</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={thR}>Rank</th>
                <th style={{ ...th, textAlign: "left" }}>Municipality</th>
                <th style={{ ...th, textAlign: "left" }}>Prefecture</th>
                <th style={thR}>Women</th>
                <th style={thR}>Men</th>
              </tr>
            </thead>
            <tbody>
              {topF.map((u, i) => (
                <tr key={u.code}>
                  <td style={tdR}>{i + 1}</td>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>
                    <Link prefetch={false} href={`/city/${u.code}`} style={link}>
                      {name(u.code, u.name)}
                    </Link>
                  </td>
                  <td style={{ ...td, textAlign: "left" }}>{PREF_ROMAJI[u.pref] ?? u.pref}</td>
                  <td style={{ ...tdR, fontWeight: 700 }}>{u.female.toFixed(1)}</td>
                  <td style={tdR}>{u.male.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ ...para, marginBottom: 0 }}>
          The top of the table mixes two kinds of places: wards of big
          metropolitan cities (Aso and Aoba, Setagaya) and small towns in
          Nagano, the prefecture long associated with longevity in Japan.
          Takamori Town, population under 13,000, ranks second.
        </p>
      </section>

      <section style={card}>
        <h2 style={h2}>The ten longest-lived municipalities — men</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={thR}>Rank</th>
                <th style={{ ...th, textAlign: "left" }}>Municipality</th>
                <th style={{ ...th, textAlign: "left" }}>Prefecture</th>
                <th style={thR}>Men</th>
                <th style={thR}>Women</th>
              </tr>
            </thead>
            <tbody>
              {topM.map((u, i) => (
                <tr key={u.code}>
                  <td style={tdR}>{i + 1}</td>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>
                    <Link prefetch={false} href={`/city/${u.code}`} style={link}>
                      {name(u.code, u.name)}
                    </Link>
                  </td>
                  <td style={{ ...td, textAlign: "left" }}>{PREF_ROMAJI[u.pref] ?? u.pref}</td>
                  <td style={{ ...tdR, fontWeight: 700 }}>{u.male.toFixed(1)}</td>
                  <td style={tdR}>{u.female.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ ...para, marginBottom: 0 }}>
          Men&apos;s rankings spread much further. The lowest value in the
          country, {lowM.male.toFixed(1)} years, is recorded in{" "}
          {name(lowM.code, lowM.name)} — a full {""}
          {(byMale[0].male - lowM.male).toFixed(1)} years below Aso Ward.
          For women the entire national range fits inside{" "}
          {(byFemale[0].female - lowF.female).toFixed(1)} years (from{" "}
          {byFemale[0].female.toFixed(1)} down to {lowF.female.toFixed(1)}).
          Male mortality simply varies more from place to place.
        </p>
      </section>

      <section style={card}>
        <h2 style={h2}>The prefecture picture</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>Prefecture (reference values)</th>
                <th style={thR}>Women</th>
                <th style={thR}>Men</th>
              </tr>
            </thead>
            <tbody>
              {topPrefs.map((p) => (
                <tr key={p.pref}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>
                    {PREF_ROMAJI[p.pref] ?? p.pref}
                  </td>
                  <td style={tdR}>{p.female.toFixed(1)}</td>
                  <td style={tdR}>{p.male.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ ...para, marginBottom: 0 }}>
          At prefecture level the leaders are Shiga, Kyoto and Okayama for
          women (88.3 each) and Shiga and Nagano for men (82.7). Aomori, in
          the far north, records the lowest values for both sexes (86.3 and
          79.3). These prefecture figures are reference values calculated
          for comparison with the municipal ones; they differ slightly from
          the separately published prefectural life tables.
        </p>
      </section>

      <section style={card}>
        <h2 style={h2}>How to read these numbers</h2>
        <p style={para}>
          Life expectancy here is life expectancy at birth: how long a
          newborn would live, on average, if the death rates observed in
          2019–2021 stayed unchanged. The tables are built from the 2020
          census and vital statistics, and are produced once every five
          years.
        </p>
        <p style={para}>
          Small towns have few deaths in any three-year window, so a single
          unusual year can swing the raw rate. To keep small-area figures
          stable, the ministry applies Bayesian estimation, borrowing
          strength from the surrounding prefecture. Even so, extreme ranks
          for very small municipalities should be read with some care.
        </p>
        <p style={{ ...para, marginBottom: 0 }}>
          Nine municipalities — mostly the towns evacuated after the 2011
          Fukushima nuclear accident, where census counts no longer reflect
          the registered population — are excluded by the ministry and do
          not appear in these tables.
        </p>
      </section>

      <p style={{ ...para, fontSize: 13, color: "#6b7280" }}>
        Source: Ministry of Health, Labour and Welfare,{" "}
        <em>2020 Municipal Life Tables</em> (published May 2023), obtained
        as the official data file via e-Stat. Full rankings in Japanese:{" "}
        <Link prefetch={false} href="/ranking/life-expectancy" style={link}>
          全国市区町村 平均寿命ランキング
        </Link>
        . See also:{" "}
        <Link prefetch={false} href="/en/healthcare-access" style={link}>
          Growing Old in Japan: How Far Is the Doctor?
        </Link>
      </p>
      <RepresentativeLinks current="life-expectancy" />
    </main>
  );
}

const lead: React.CSSProperties = { fontSize: 16, lineHeight: 1.9, marginBottom: 24 };
const card: React.CSSProperties = {
  background: "#ffffff",
  border: "1px solid #e5e7eb",
  borderRadius: 12,
  padding: 20,
  marginBottom: 24,
};
const h2: React.CSSProperties = { fontSize: 20, fontWeight: 700, margin: "0 0 12px" };
const para: React.CSSProperties = { lineHeight: 1.9, margin: "0 0 12px" };
const tbl: React.CSSProperties = { width: "100%", borderCollapse: "collapse" };
const th: React.CSSProperties = {
  padding: "8px 10px",
  borderBottom: "2px solid #e5e7eb",
  fontSize: 13,
  color: "#6b7280",
};
const thR: React.CSSProperties = { ...th, textAlign: "right" };
const td: React.CSSProperties = {
  padding: "8px 10px",
  borderBottom: "1px solid #f1f5f9",
  fontSize: 14,
};
const tdR: React.CSSProperties = { ...td, textAlign: "right" };
const link: React.CSSProperties = { color: "#2563eb" };
