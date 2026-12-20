import Link from "next/link";
import RepresentativeLinks from "../RepresentativeLinks";

import { SITE_NAME } from "@/lib/site";
import { getLifeExpectancyUnits } from "@/lib/lifeExpectancy";
import { getFuture, popIndex2050 } from "@/lib/futurePopulation";

const PATH = "/en/life-expectancy-future-population";

export const metadata = {
  alternates: { canonical: PATH },
  // v50: English pages are narrowed to 10 flagship guides for indexing
  // (overlaps birth-rate-future-population and life-expectancy-income); this page stays reachable from /en with follow.
  robots: { index: false, follow: true },
  title: `Will Japan's Longest-Lived Towns Still Have People in 2050? Life Expectancy × Future Population | ${SITE_NAME}`,
  description:
    "Crossing the 2020 municipal life tables with official 2050 population projections: towns projected to keep their people live a little longer today (rank correlation 0.38) — but some of Japan's longest-lived towns are projected to lose over half their population.",
  openGraph: {
    title: "Will Japan's Longest-Lived Towns Still Have People in 2050?",
    description:
      "Longevity and population futures overlap, but they are not the same thing: Ina City lives to 86.0 on average, yet is projected to shrink to 76% by 2050.",
    images: ["/images/og-default.png"],
  },
};

/** 特集する自治体の英語表記(市区町村コード→英語名) */
const ROMAJI: Record<string, string> = {
  "14137": "Aso Ward, Kawasaki",
  "25206": "Kusatsu City",
  "13112": "Setagaya Ward",
  "13203": "Musashino City",
  "12220": "Nagareyama City",
  "20209": "Ina City",
  "27321": "Toyono Town",
  "32343": "Okuizumo Town",
  "20213": "Iiyama City",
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

type Row = {
  code: string;
  name: string;
  pref: string;
  male: number;
  female: number;
  avg: number;
  /** 2050年人口の2020年比(%) */
  ratio: number;
  /** 推計の基準年(2020年)の人口 */
  pop2020: number;
};

function spearman(xs: number[], ys: number[]): number {
  const rank = (v: number[]) => {
    const s = v.map((x, i) => [x, i] as const).sort((a, b) => a[0] - b[0]);
    const r = new Array<number>(v.length);
    let i = 0;
    while (i < s.length) {
      let j = i;
      while (j + 1 < s.length && s[j + 1][0] === s[i][0]) j++;
      const avg = (i + j) / 2 + 1;
      for (let k = i; k <= j; k++) r[s[k][1]] = avg;
      i = j + 1;
    }
    return r;
  };
  const rx = rank(xs);
  const ry = rank(ys);
  const n = xs.length;
  const mx = rx.reduce((a, b) => a + b, 0) / n;
  const my = ry.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let dx = 0;
  let dy = 0;
  for (let i = 0; i < n; i++) {
    num += (rx[i] - mx) * (ry[i] - my);
    dx += (rx[i] - mx) ** 2;
    dy += (ry[i] - my) ** 2;
  }
  return num / Math.sqrt(dx * dy);
}

function median(v: number[]): number {
  const s = [...v].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export default function Page() {
  const rows: Row[] = [];
  for (const u of getLifeExpectancyUnits()) {
    const f = getFuture(u.code);
    if (!f || f.pop[0] <= 0) continue;
    rows.push({
      code: u.code,
      name: u.name,
      pref: u.pref,
      male: u.male,
      female: u.female,
      avg: (u.male + u.female) / 2,
      ratio: popIndex2050(f),
      pop2020: f.pop[0],
    });
  }

  const ratios = rows.map((r) => r.ratio);
  const corrAvg = spearman(ratios, rows.map((r) => r.avg));
  const corrMale = spearman(ratios, rows.map((r) => r.male));
  const corrFemale = spearman(ratios, rows.map((r) => r.female));

  const sorted = [...rows].sort((a, b) => a.ratio - b.ratio);
  const q = Math.floor(sorted.length / 4);
  const quartiles = [0, 1, 2, 3].map((i) => {
    const grp = i < 3 ? sorted.slice(i * q, (i + 1) * q) : sorted.slice(3 * q);
    return {
      label: ["Bottom 25% (shrinking fastest)", "25–50%", "50–75%", "Top 25% (holding up best)"][i],
      n: grp.length,
      ratio: median(grp.map((r) => r.ratio)),
      avg: median(grp.map((r) => r.avg)),
      male: median(grp.map((r) => r.male)),
      female: median(grp.map((r) => r.female)),
    };
  });

  const overallMedian = median(rows.map((r) => r.avg));
  const keepers = rows.filter((r) => r.ratio >= 100);
  const keepersMedian = median(keepers.map((r) => r.avg));
  const keepersAbove = keepers.filter((r) => r.avg >= overallMedian).length;

  const leSorted = [...rows.map((r) => r.avg)].sort((a, b) => a - b);
  const le90 = leSorted[Math.floor(leSorted.length * 0.9)];
  const longLifeShrinking = rows.filter(
    (r) => r.avg >= le90 && r.ratio <= 60 && r.pop2020 >= 5000
  );

  const featured = (code: string) => rows.find((r) => r.code === code);
  const keepAndLong = ["14137", "25206", "13112", "13203", "12220"]
    .map(featured)
    .filter((r): r is Row => r != null);
  const longButShrink = ["20209", "27321", "32343", "20213"]
    .map(featured)
    .filter((r): r is Row => r != null);

  return (
    <main style={{ maxWidth: 820, margin: "0 auto", padding: "32px 20px 72px" }}>
      <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 8 }}>
        <Link prefetch={false} href="/en" style={{ color: "#2563eb" }}>
          Japan Municipal Data — English
        </Link>
        {" / "}Life expectancy and future population
      </p>
      <h1 style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.35, marginBottom: 8 }}>
        Will Japan&apos;s Longest-Lived Towns Still Have People in 2050?
      </h1>
      <p style={{ fontSize: 13, color: "#9ca3af", marginBottom: 20 }}>Published December 10, 2026</p>
      <p style={lead}>
        Japan is famous for two things at once: the world&apos;s longest
        lives, and a population that is shrinking town by town. Crossing the
        Ministry of Health&apos;s 2020 municipal life tables with the
        official 2050 population projections for{" "}
        <strong>{rows.length.toLocaleString()} municipalities</strong> asks
        whether the two maps are the same map. Partly, yes: towns projected
        to keep their population live a little longer today, with a Spearman
        rank correlation of <strong>{corrAvg.toFixed(2)}</strong> between
        life expectancy and the 2050 population ratio. But the overlap is
        only partial — and some of the longest-lived towns in the country
        are projected to lose a third to a half of their people.
      </p>

      <section style={card}>
        <h2 style={h2}>The staircase: towns that keep people live longer</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>2050 population group</th>
                <th style={thR}>Towns</th>
                <th style={thR}>Median 2050 / 2020</th>
                <th style={thR}>Median life expectancy</th>
                <th style={thR}>Men</th>
                <th style={thR}>Women</th>
              </tr>
            </thead>
            <tbody>
              {quartiles.map((g) => (
                <tr key={g.label}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>{g.label}</td>
                  <td style={tdR}>{g.n.toLocaleString()}</td>
                  <td style={tdR}>{g.ratio.toFixed(1)}%</td>
                  <td style={tdR}>{g.avg.toFixed(2)} yrs</td>
                  <td style={tdR}>{g.male.toFixed(1)}</td>
                  <td style={tdR}>{g.female.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ ...para, marginBottom: 0 }}>
          Split towns into four groups by their projected 2050 population
          and the median life expectancy climbs a clean staircase, from{" "}
          {quartiles[0].avg.toFixed(2)} years in the fastest-shrinking
          group to {quartiles[3].avg.toFixed(2)} in the group holding up
          best. The pattern holds for both sexes (rank correlation{" "}
          {corrMale.toFixed(2)} for men, {corrFemale.toFixed(2)} for
          women). Just {keepers.length} municipalities are projected to
          maintain or grow their population by 2050; their median life
          expectancy is {keepersMedian.toFixed(2)} years, above the overall
          median of {overallMedian.toFixed(2)}, and {keepersAbove} of them
          sit at or above that overall median for longevity too.
        </p>
      </section>

      <section style={card}>
        <h2 style={h2}>Where both stories are happy</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>Municipality</th>
                <th style={{ ...th, textAlign: "left" }}>Prefecture</th>
                <th style={thR}>Life expectancy</th>
                <th style={thR}>2050 / 2020</th>
              </tr>
            </thead>
            <tbody>
              {keepAndLong.map((r) => (
                <tr key={r.code}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>
                    <Link prefetch={false} href={`/city/${r.code}`} style={link}>
                      {ROMAJI[r.code] ?? r.name}
                    </Link>
                  </td>
                  <td style={{ ...td, textAlign: "left" }}>{PREF_ROMAJI[r.pref] ?? r.pref}</td>
                  <td style={tdR}>{r.avg.toFixed(1)} yrs</td>
                  <td style={tdR}>{r.ratio.toFixed(0)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ ...para, marginBottom: 0 }}>
          The overlap group is dominated by metropolitan suburbs. Aso Ward
          in Kawasaki — the longest-lived municipality in Japan at 86.6
          years on average — is also projected to grow to 105% by 2050.
          Kusatsu in Shiga, Setagaya and Musashino in Tokyo, and Nagareyama
          in Chiba pair top-decile longevity with stable or growing
          populations: places where young families keep arriving while
          older residents live long.
        </p>
      </section>

      <section style={card}>
        <h2 style={h2}>The exception: long lives, emptying towns</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>Municipality</th>
                <th style={{ ...th, textAlign: "left" }}>Prefecture</th>
                <th style={thR}>Life expectancy</th>
                <th style={thR}>2050 / 2020</th>
              </tr>
            </thead>
            <tbody>
              {longButShrink.map((r) => (
                <tr key={r.code}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>
                    <Link prefetch={false} href={`/city/${r.code}`} style={link}>
                      {ROMAJI[r.code] ?? r.name}
                    </Link>
                  </td>
                  <td style={{ ...td, textAlign: "left" }}>{PREF_ROMAJI[r.pref] ?? r.pref}</td>
                  <td style={tdR}>{r.avg.toFixed(1)} yrs</td>
                  <td style={tdR}>{r.ratio.toFixed(0)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ ...para, marginBottom: 0 }}>
          The mirror image is just as real: {longLifeShrinking.length}{" "}
          municipalities with at least 5,000 residents rank in the top 10%
          for life expectancy yet are projected to lose 40% or more of
          their population by 2050. Ina City in Nagano averages 86.0 years —
          among the longest-lived places in the country — but is projected
          to fall to 76%. Toyono in Osaka drops to 41%, Okuizumo in Shimane
          to 48%. In regions like Nagano and Shimane, the people alive
          today live exceptionally long, but younger generations have been
          leaving for decades and few children are born to replace them.
          How long current residents live, and whether the next generation
          stays, are two different dynamics — and this dataset shows they
          can point in opposite directions.
        </p>
      </section>

      <section style={card}>
        <h2 style={h2}>How to read this</h2>
        <p style={para}>
          Part of the correlation is built into the machinery. The official
          projections assume age-specific mortality rates, so a town where
          fewer people die mechanically loses population more slowly. The
          rest of the overlap is geography: many of Japan&apos;s
          longest-lived municipalities are affluent suburbs of Tokyo, Osaka
          and Nagoya, which also keep attracting young families. This
          dataset cannot separate the two contributions, and the
          correlation — a rank correlation — says nothing about causation
          in either direction.
        </p>
        <p style={{ ...para, marginBottom: 0 }}>
          The projections are the National Institute of Population and
          Social Security Research&apos;s 2023 estimates (medium-fertility,
          medium-mortality assumptions), benchmarked to the 2020 census.
          They are a structured view of current trends, not a forecast set
          in stone: migration patterns can and do change. Life expectancy
          here is the average of the male and female values in the 2020
          municipal life tables, where small municipalities are estimated
          with Bayesian methods.
        </p>
      </section>

      <p style={{ ...para, fontSize: 13, color: "#6b7280" }}>
        Sources: Ministry of Health, Labour and Welfare,{" "}
        <em>2020 Municipal Life Tables</em> (published May 2023); National
        Institute of Population and Social Security Research,{" "}
        <em>Regional Population Projections for Japan (2023)</em>. Full
        analysis in Japanese:{" "}
        <Link prefetch={false} href="/articles/life-expectancy-future-population-analysis" style={link}>
          平均寿命×将来推計人口の掛け合わせ分析
        </Link>
        . See also:{" "}
        <Link prefetch={false} href="/en/life-expectancy" style={link}>
          Where Do People Live Longest in Japan?
        </Link>{" "}
        and{" "}
        <Link prefetch={false} href="/en/life-expectancy-income" style={link}>
          Do Richer Towns Live Longer in Japan?
        </Link>
      </p>
      <RepresentativeLinks current="life-expectancy-future-population" />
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
const tdR: React.CSSProperties = { ...td, textAlign: "right", fontVariantNumeric: "tabular-nums" };
const link: React.CSSProperties = { color: "#2563eb" };
