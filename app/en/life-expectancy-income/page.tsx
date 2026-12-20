import Link from "next/link";
import RepresentativeLinks from "../RepresentativeLinks";
import OverseasContext from "../OverseasContext";

import { SITE_NAME } from "@/lib/site";
import { getLifeExpectancyUnits } from "@/lib/lifeExpectancy";
import { allTax } from "@/lib/taxableIncome";

const PATH = "/en/life-expectancy-income";

export const metadata = {
  alternates: { canonical: PATH },
  title: `Do Richer Towns Live Longer in Japan? Income × Life Expectancy in 1,712 Municipalities | ${SITE_NAME}`,
  description:
    "Crossing municipal life tables with taxable income for 1,712 Japanese municipalities: men's life expectancy rises with income (rank correlation 0.34), women's barely moves (0.10) — and 29 low-income towns are among the longest-lived in the country.",
  openGraph: {
    title: "Do Richer Towns Live Longer in Japan?",
    description:
      "Income and longevity, town by town: the link is real for men, almost absent for women, and the exceptions are the interesting part.",
    images: ["/images/og-default.png"],
  },
};

/** 特集する自治体の英語表記(市区町村コード→英語名) */
const ROMAJI: Record<string, string> = {
  "43444": "Kosa Town",
  "32343": "Okuizumo Town",
  "20213": "Iiyama City",
  "33461": "Yakage Town",
  "34214": "Akitakata City",
  "01511": "Sarufutsu Village",
  "02411": "Rokkasho Village",
  "22205": "Atami City",
  "08232": "Kamisu City",
  "13103": "Minato Ward, Tokyo",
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
  /** 納税義務者1人あたり課税対象所得(万円) */
  income: number;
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
  const tax = new Map(allTax().map((t) => [t.code, t]));
  const rows: Row[] = [];
  for (const u of getLifeExpectancyUnits()) {
    const t = tax.get(u.code);
    if (!t) continue;
    rows.push({
      code: u.code,
      name: u.name,
      pref: u.pref,
      male: u.male,
      female: u.female,
      avg: (u.male + u.female) / 2,
      income: t.incomePerTaxpayer,
    });
  }
  // 例外の件数(所得下位×寿命上位=29、所得上位×寿命下位=46)は、人口条件を付けた
  // 日本語版の集計(2026-12-09)で確定した値を本文に記載している
  const incomes = rows.map((r) => r.income);
  const corrMale = spearman(incomes, rows.map((r) => r.male));
  const corrFemale = spearman(incomes, rows.map((r) => r.female));

  const sorted = [...rows].sort((a, b) => a.income - b.income);
  const q = Math.floor(sorted.length / 4);
  const quartiles = [0, 1, 2, 3].map((i) => {
    const grp = i < 3 ? sorted.slice(i * q, (i + 1) * q) : sorted.slice(3 * q);
    return {
      label: ["Bottom 25%", "25–50%", "50–75%", "Top 25%"][i],
      n: grp.length,
      income: median(grp.map((r) => r.income)),
      male: median(grp.map((r) => r.male)),
      female: median(grp.map((r) => r.female)),
    };
  });

  const featured = (code: string) => rows.find((r) => r.code === code);
  const lowIncomeLongLife = ["43444", "32343", "20213", "33461", "34214"]
    .map(featured)
    .filter((r): r is Row => r != null);
  const highIncomeShorter = ["02411", "22205", "08232", "01511"]
    .map(featured)
    .filter((r): r is Row => r != null);
  const minato = featured("13103");
  const yen = (man: number) => `¥${(man / 100).toFixed(2)}M`;

  return (
    <main style={{ maxWidth: 820, margin: "0 auto", padding: "32px 20px 72px" }}>
      <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 8 }}>
        <Link prefetch={false} href="/en" style={{ color: "#2563eb" }}>
          Japan Municipal Data — English
        </Link>
        {" / "}Income and life expectancy
      </p>
      <h1 style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.35, marginBottom: 8 }}>
        Do Richer Towns Live Longer in Japan?
      </h1>
      <p style={{ fontSize: 13, color: "#9ca3af", marginBottom: 20 }}>Published December 9, 2026</p>
      <p style={lead}>
        It feels intuitive that wealth buys years of life. Crossing two
        official datasets for <strong>{rows.length.toLocaleString()} Japanese
        municipalities</strong> — the Ministry of Health&apos;s 2020 municipal
        life tables and per-taxpayer taxable income from the Ministry of
        Internal Affairs — shows the intuition is only half right, and the
        half it misses is the interesting one. For <strong>men</strong>, life
        expectancy rises steadily with a town&apos;s income (Spearman rank
        correlation <strong>{corrMale.toFixed(2)}</strong>). For{" "}
        <strong>women</strong>, it barely moves at all (
        <strong>{corrFemale.toFixed(2)}</strong>): the median woman lives
        about 87.5 years whether her town is in the poorest quarter of the
        country or the richest.
      </p>

      <section style={card}>
        <h2 style={h2}>The staircase — for men only</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>Income group</th>
                <th style={thR}>Towns</th>
                <th style={thR}>Median income / taxpayer</th>
                <th style={thR}>Median life expectancy, men</th>
                <th style={thR}>Median life expectancy, women</th>
              </tr>
            </thead>
            <tbody>
              {quartiles.map((g) => (
                <tr key={g.label}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>{g.label}</td>
                  <td style={tdR}>{g.n.toLocaleString()}</td>
                  <td style={tdR}>{yen(g.income)}</td>
                  <td style={tdR}>{g.male.toFixed(1)} yrs</td>
                  <td style={tdR}>{g.female.toFixed(1)} yrs</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ ...para, marginBottom: 0 }}>
          Split towns into four income groups and the men&apos;s medians
          climb a clean staircase, from {quartiles[0].male.toFixed(1)} years
          in the poorest group to {quartiles[3].male.toFixed(1)} in the
          richest — a gap of about{" "}
          {(quartiles[3].male - quartiles[0].male).toFixed(1)} years. The
          women&apos;s medians, {quartiles[0].female.toFixed(1)} and{" "}
          {quartiles[3].female.toFixed(1)}, are indistinguishable. One
          consequence: the sex gap in longevity is widest in low-income
          towns (a median of 6.5 years) and narrowest in high-income ones
          (5.9 years), because it is men&apos;s lifespan that moves.
          {minato ? (
            <>
              {" "}
              Even Minato Ward in Tokyo — Japan&apos;s richest municipality
              at {yen(minato.income)} per taxpayer — fits the pattern rather
              than breaking it: {minato.male.toFixed(1)} years for men and{" "}
              {minato.female.toFixed(1)} for women, above the national
              reference values for both sexes, but not off the chart.
            </>
          ) : null}
        </p>
      </section>

      <section style={card}>
        <h2 style={h2}>Exception 1: modest incomes, very long lives</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>Municipality</th>
                <th style={{ ...th, textAlign: "left" }}>Prefecture</th>
                <th style={thR}>Income / taxpayer</th>
                <th style={thR}>Men</th>
                <th style={thR}>Women</th>
              </tr>
            </thead>
            <tbody>
              {lowIncomeLongLife.map((r) => (
                <tr key={r.code}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>
                    <Link prefetch={false} href={`/city/${r.code}`} style={link}>
                      {ROMAJI[r.code] ?? r.name}
                    </Link>
                  </td>
                  <td style={{ ...td, textAlign: "left" }}>{PREF_ROMAJI[r.pref] ?? r.pref}</td>
                  <td style={tdR}>{yen(r.income)}</td>
                  <td style={tdR}>{r.male.toFixed(1)}</td>
                  <td style={tdR}>{r.female.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ ...para, marginBottom: 0 }}>
          Twenty-nine towns with at least 10,000 residents sit in the
          poorest income quarter yet the longest-lived quarter of the
          country. They are mostly rural municipalities — Kosa in Kumamoto,
          Okuizumo in Shimane, Iiyama in Nagano — far from the metropolitan
          salary economy. Whatever keeps their residents alive is not
          captured by taxable income: diet, work, community ties and local
          habits are candidates, but this dataset cannot separate them, and
          any stronger claim would be speculation.
        </p>
      </section>

      <section style={card}>
        <h2 style={h2}>Exception 2: high incomes, shorter lives</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>Municipality</th>
                <th style={{ ...th, textAlign: "left" }}>Prefecture</th>
                <th style={thR}>Income / taxpayer</th>
                <th style={thR}>Men</th>
                <th style={thR}>Women</th>
              </tr>
            </thead>
            <tbody>
              {highIncomeShorter.map((r) => (
                <tr key={r.code}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>
                    <Link prefetch={false} href={`/city/${r.code}`} style={link}>
                      {ROMAJI[r.code] ?? r.name}
                    </Link>
                  </td>
                  <td style={{ ...td, textAlign: "left" }}>{PREF_ROMAJI[r.pref] ?? r.pref}</td>
                  <td style={tdR}>{yen(r.income)}</td>
                  <td style={tdR}>{r.male.toFixed(1)}</td>
                  <td style={tdR}>{r.female.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ ...para, marginBottom: 0 }}>
          The mirror image also exists: 46 towns of at least 5,000 residents
          are in the top income quarter but the shortest-lived quarter.
          Sarufutsu Village in Hokkaido — famous in Japan for scallop
          wealth, with the eighth-highest income per taxpayer in the
          country at ¥7.52M — records male life expectancy of 80.7 years,
          below the national reference value of 81.5. Rokkasho (nuclear
          facilities), Kamisu (a petrochemical belt) and Atami (a hot-spring
          resort) tell a similar story: where a single industry lifts the
          average income, the average says less about the everyday lives —
          and lifespans — of the people who live there.
        </p>
      </section>

      <section style={card}>
        <h2 style={h2}>How to read this</h2>
        <p style={para}>
          The income figure is taxable income per taxpayer (people liable
          for the municipal inhabitant tax on income), based on income
          earned in 2024 and taxed in fiscal 2025. It describes taxpayers,
          not all residents, and a town&apos;s average can be pulled up by a
          small number of very high earners or a single dominant industry.
        </p>
        <p style={para}>
          The two datasets also sit about five years apart — life tables
          from 2020, income from 2024 earnings — so this is a comparison of
          regional structure, not a snapshot of cause and effect. The
          correlation is a rank correlation (Spearman), which measures
          whether the two orderings move together, not why.
        </p>
        <p style={{ ...para, marginBottom: 0 }}>
          Designated cities (Sapporo, Sendai, Osaka and the like) are
          excluded: their tax data is published for the city as a whole,
          while their life tables are published by ward, so the two cannot
          be matched unit for unit. Tokyo&apos;s 23 wards are included,
          because both datasets publish them ward by ward.
        </p>
      </section>

      <p style={{ ...para, fontSize: 13, color: "#6b7280" }}>
        Sources: Ministry of Health, Labour and Welfare,{" "}
        <em>2020 Municipal Life Tables</em> (published May 2023); Ministry
        of Internal Affairs and Communications, municipal tax survey for
        fiscal 2025. Full analysis in Japanese:{" "}
        <Link prefetch={false} href="/articles/life-expectancy-income-analysis" style={link}>
          平均寿命×課税所得の掛け合わせ分析
        </Link>
        . See also:{" "}
        <Link prefetch={false} href="/en/healthcare-access" style={link}>
          Growing Old in Japan: How Far Is the Doctor?
        </Link>
      </p>
      <RepresentativeLinks current="life-expectancy-income" />
      <OverseasContext>
        <p style={{ margin: 0 }}>Japan's life expectancy is among the world's highest, and municipal life tables let us ask whether richer towns live longer within one country and one health system. Because health insurance is universal and care is nationally priced, the income gradient here is not mainly about buying better treatment — which makes the sex difference in the correlation (clear for men, weak for women) the most interesting part for international comparison.</p>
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
