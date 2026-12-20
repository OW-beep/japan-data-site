import Link from "next/link";
import RepresentativeLinks from "../RepresentativeLinks";
import OverseasContext from "../OverseasContext";

import { SITE_NAME } from "@/lib/site";
import { getCities } from "@/lib/getCities";
import { futureRows } from "@/lib/futurePopulation";

const PATH = "/en/birth-rate-future-population";

export const metadata = {
  alternates: { canonical: PATH },
  title: `Japan's Highest Birth Rates Won't Save Its Shrinking Towns | ${SITE_NAME}`,
  description:
    "Crossing municipal fertility rates with official 2050 population projections for 1,655 Japanese municipalities: the rank correlation is only 0.20. The town with Japan's highest fertility (2.25) is projected to keep just 60.8% of its people, while a Tokyo commuter city at 1.59 grows to 120.9%.",
  openGraph: {
    title: "Japan's Highest Birth Rates Won't Save Its Shrinking Towns",
    description:
      "Fertility is only weakly tied to whether a Japanese town keeps its people by 2050 (rank correlation 0.20). Age structure and migration matter far more.",
    images: ["/images/og-default.png"],
  },
};

/** 特集する自治体の英語表記(市区町村コード→英語名) */
const ROMAJI: Record<string, string> = {
  "46530": "Tokunoshima Town",
  "42209": "Tsushima City",
  "42207": "Hirado City",
  "43447": "Yamato Town",
  "12220": "Nagareyama City",
  "13203": "Musashino City",
  "40130": "Fukuoka City",
  "47362": "Yaese Town",
  "47350": "Haebaru Town",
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
  /** 合計特殊出生率(2018〜2022年の5年計) */
  br: number;
  /** 2050年人口の2020年比(%) */
  ratio: number;
  /** 転入超過率(%) */
  net: number;
  /** 2020年の高齢化率(%) */
  elderly: number;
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
  const future = new Map(
    futureRows()
      .filter((r) => r.kind !== "0")
      .map((r) => [r.code, r])
  );
  const rows: Row[] = [];
  for (const c of getCities()) {
    const f = future.get(c.code);
    if (!f || f.pop[0] <= 0) continue;
    if (c.birthRate == null) continue;
    if (c.inMigrants == null || c.outMigrants == null || c.population <= 0) continue;
    const [pref, ...rest] = c.name.split(" ");
    rows.push({
      code: c.code,
      name: rest.join(" ") || c.name,
      pref,
      br: c.birthRate,
      ratio: (f.pop[6] / f.pop[0]) * 100,
      net: ((c.inMigrants - c.outMigrants) / c.population) * 100,
      elderly: f.elderly[0],
    });
  }

  const corrBirth = spearman(rows.map((r) => r.br), rows.map((r) => r.ratio));
  const corrNet = spearman(rows.map((r) => r.net), rows.map((r) => r.ratio));
  const corrElderly = spearman(rows.map((r) => r.elderly), rows.map((r) => r.ratio));

  const sorted = [...rows].sort((a, b) => a.br - b.br);
  const q = Math.floor(sorted.length / 4);
  const quartiles = [0, 1, 2, 3].map((i) => {
    const grp = i < 3 ? sorted.slice(i * q, (i + 1) * q) : sorted.slice(3 * q);
    return {
      label: ["Lowest-fertility 25%", "25–50%", "50–75%", "Highest-fertility 25%"][i],
      n: grp.length,
      br: median(grp.map((r) => r.br)),
      ratio: median(grp.map((r) => r.ratio)),
      net: median(grp.map((r) => r.net)),
    };
  });

  const highBirth = rows.filter((r) => r.br >= 1.8);
  const highBirthShrinking = highBirth.filter((r) => r.ratio < 70).length;
  const highBirthHolding = highBirth.filter((r) => r.ratio >= 100).length;
  const keepers = rows.filter((r) => r.ratio >= 100);
  const keepersElderly = median(keepers.map((r) => r.elderly));
  const overallElderly = median(rows.map((r) => r.elderly));

  const featured = (code: string) => rows.find((r) => r.code === code);
  const paradox = ["46530", "42209", "42207", "43447"]
    .map(featured)
    .filter((r): r is Row => r != null);
  const holding = ["12220", "13203", "40130", "47362", "47350"]
    .map(featured)
    .filter((r): r is Row => r != null);

  const townTable = (list: Row[], caption: string) => (
    <div style={{ overflowX: "auto" }}>
      <table style={tbl}>
        <thead>
          <tr>
            <th style={{ ...th, textAlign: "left" }}>{caption}</th>
            <th style={thR}>Fertility rate</th>
            <th style={thR}>2050 population (2020 = 100)</th>
            <th style={thR}>Net migration rate</th>
          </tr>
        </thead>
        <tbody>
          {list.map((r) => (
            <tr key={r.code}>
              <td style={{ ...td, fontWeight: 600 }}>
                {ROMAJI[r.code] ?? r.name}
                <span style={{ color: "#6b7280", fontWeight: 400 }}>
                  {" "}
                  ({PREF_ROMAJI[r.pref] ?? r.pref})
                </span>
              </td>
              <td style={tdR}>{r.br.toFixed(2)}</td>
              <td style={tdR}>{r.ratio.toFixed(1)}%</td>
              <td style={tdR}>
                {r.net >= 0 ? "+" : ""}
                {r.net.toFixed(2)}%
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <main style={{ maxWidth: 820, margin: "0 auto", padding: "32px 20px 72px" }}>
      <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 8 }}>
        <Link prefetch={false} href="/en" style={{ color: "#2563eb" }}>
          Japan Municipal Data — English
        </Link>
        {" / "}Birth rates and future population
      </p>
      <h1 style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.35, marginBottom: 8 }}>
        Japan&apos;s Highest Birth Rates Won&apos;t Save Its Shrinking Towns
      </h1>
      <p style={{ fontSize: 13, color: "#9ca3af", marginBottom: 20 }}>Published December 11, 2026</p>
      <p style={lead}>
        Japan&apos;s demographic debate usually starts with the birth rate:
        if only families had more children, the argument goes, towns would
        stop shrinking. Crossing official municipal fertility rates with
        the government&apos;s 2050 population projections for{" "}
        <strong>{rows.length.toLocaleString()} municipalities</strong>{" "}
        (excluding city wards) tells a more complicated story. The rank
        correlation between fertility and the share of population a town
        keeps by 2050 is just <strong>{corrBirth.toFixed(2)}</strong> —
        real, but weak. What a town&apos;s future actually tracks is how
        old it already is, and whether people are moving in.
      </p>

      <section style={card}>
        <h2 style={h2}>A small staircase, not a rescue</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>Fertility group</th>
                <th style={thR}>Municipalities</th>
                <th style={thR}>Median fertility</th>
                <th style={thR}>Median 2050 ratio</th>
                <th style={thR}>Median net migration</th>
              </tr>
            </thead>
            <tbody>
              {quartiles.map((g) => (
                <tr key={g.label}>
                  <td style={{ ...td, fontWeight: 600 }}>{g.label}</td>
                  <td style={tdR}>{g.n.toLocaleString()}</td>
                  <td style={tdR}>{g.br.toFixed(2)}</td>
                  <td style={tdR}>{g.ratio.toFixed(1)}%</td>
                  <td style={tdR}>{g.net.toFixed(2)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={para}>
          Towns with higher fertility do keep more of their people: the
          median 2050 ratio rises from {quartiles[0].ratio.toFixed(1)}% in
          the lowest-fertility quarter to {quartiles[3].ratio.toFixed(1)}%
          in the highest. But the whole staircase is under ten points —
          and net migration is negative in every group. Fertility and
          migration turn out to be almost unrelated to each other: the
          towns where babies are born are not, in general, the towns
          people move to.
        </p>
      </section>

      <section style={card}>
        <h2 style={h2}>The paradox towns: many children, fewer people</h2>
        {townTable(paradox, "High fertility, shrinking fast")}
        <p style={para}>
          Of the {highBirth.length} municipalities with a fertility rate
          of 1.8 or more — close to replacement level, and far above
          Japan&apos;s national figure — {highBirthShrinking} are projected
          to keep less than 70% of their 2020 population by 2050, and only{" "}
          {highBirthHolding} hold or grow. Tokunoshima Town in Kagoshima
          has the highest fertility in the dataset, 2.25, yet is projected
          to shrink to 60.8%. Tsushima, Hirado and Yamato tell the same
          story at different scales.
        </p>
        <p style={{ ...para, marginBottom: 0 }}>
          The arithmetic is not mysterious. A fertility rate counts
          children per woman; it says nothing about how many women of
          childbearing age still live in town. Where young people leave
          for school and work — visible in the negative net migration
          rates above — each generation of parents is smaller than the
          last, however many children each family has. These are often
          island and mountain communities with strong family cultures;
          what they lack is not children per family, but families.
        </p>
      </section>

      <section style={card}>
        <h2 style={h2}>Where the people actually stay</h2>
        {townTable(holding, "Holding or growing by 2050")}
        <p style={para}>
          Nagareyama City, a commuter city northeast of Tokyo that built
          its brand on childcare, has a fertility rate of 1.59 and the
          strongest 2050 outlook of any sizable city: 120.9% of its 2020
          population. Musashino, in western Tokyo, sits at 1.09 — and
          still grows to 105.8%. Across all {keepers.length}{" "}
          municipalities projected to hold or grow, the median share of
          residents aged 65+ in 2020 was {keepersElderly.toFixed(1)}%,
          against {overallElderly.toFixed(1)}% overall.
        </p>
        <p style={{ ...para, marginBottom: 0 }}>
          The exceptions that combine both are mostly in Okinawa —
          Yaese and Haebaru above — where high fertility meets in-migration
          and a young age structure. They are the proof that the two
          ingredients work when they arrive together; the dataset&apos;s
          message is how rarely they do.
        </p>
      </section>

      <section style={card}>
        <h2 style={h2}>How to read this</h2>
        <p style={para}>
          Two stronger correlations frame the result. Net migration tracks
          the 2050 ratio at {corrNet.toFixed(2)}, and the 2020 elderly
          share at {corrElderly.toFixed(2)}. Both come with a caveat:
          official projections are built from today&apos;s age structure
          and carry forward past migration tendencies, so part of each
          correlation is mechanical — the machinery restating its inputs.
          Even allowing for that, the ordering is informative for anyone
          weighing a move to Japan, or reading its depopulation headlines:
          a town&apos;s fertility rate describes how its families live,
          while its age structure and migration balance describe whether
          the town itself will still be there.
        </p>
        <p style={{ ...para, marginBottom: 0 }}>
          Fertility here is the total fertility rate from the Ministry of
          Health&apos;s municipal vital statistics, pooled over 2018–2022
          (not directly comparable to single-year national figures). The
          projections are the National Institute of Population and Social
          Security Research&apos;s 2023 estimates under medium-fertility,
          medium-mortality assumptions, benchmarked to the 2020 census.
          They describe current trends extended, not a fixed future:
          migration patterns can and do change.
        </p>
      </section>

      <p style={{ ...para, fontSize: 13, color: "#6b7280" }}>
        Sources: Ministry of Health, Labour and Welfare,{" "}
        <em>Municipal Vital Statistics</em> (2018–2022 pooled); National
        Institute of Population and Social Security Research,{" "}
        <em>Regional Population Projections for Japan (2023)</em>. Full
        analysis in Japanese:{" "}
        <Link prefetch={false} href="/articles/birth-rate-future-population-analysis" style={link}>
          出生率×将来推計人口の掛け合わせ分析
        </Link>
        . See also:{" "}
        <Link prefetch={false} href="/en/shrinking-towns" style={link}>
          The Fastest-Shrinking Towns in Japan
        </Link>
      </p>
      <RepresentativeLinks current="birth-rate-future-population" />
      <OverseasContext>
        <p style={{ margin: 0 }}>A total fertility rate above replacement level does not guarantee a growing town. What matters is how many women of childbearing age actually live there, which is why some high-fertility towns in this analysis still shrink in official projections to 2050. Readers comparing Japan with higher-fertility countries should watch the age structure and migration columns, not the fertility headline alone.</p>
      </OverseasContext>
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
const para: React.CSSProperties = { lineHeight: 1.9, margin: "12px 0" };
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
