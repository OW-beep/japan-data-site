import Link from "next/link";

/**
 * 英語ページ末尾の「More in English」導線(v52)。
 *
 * 英語ページは代表10本だけを index 対象とし、残り22本は noindex,follow
 * (v50)。末尾の相互リンクが noindex ページ同士を巡回させる形になっていた
 * ため、末尾導線は代表10本へのリンクだけに絞る。v52ではさらに、
 * 代表10本の本文から noindex22本への文脈リンクも外し(19本)、
 * /en の一覧から残り22本の掲載・リンク自体をやめた。到達経路は
 * noindex ページ同士の文脈リンクと直接URLだけに絞る。
 * 実測(app/en 内の描画リンク): noindex22本への流入73→32、
 * 代表10本へは134→136。
 */
export const REPRESENTATIVE_EN = [
  { slug: "akiya", title: "Akiya: where the empty houses really are" },
  { slug: "birth-rate-future-population", title: "Japan's highest birth rates won't save its shrinking towns" },
  { slug: "foreign-residents", title: "Foreign residents and Japan's population decline" },
  { slug: "furusato-hometown-tax", title: "Furusato nozei: Japan's hometown tax, explained" },
  { slug: "healthcare-access", title: "Growing old in Japan: how far is the doctor?" },
  { slug: "income-and-population", title: "Do richer towns in Japan grow?" },
  { slug: "life-expectancy-income", title: "Do richer towns live longer in Japan?" },
  { slug: "shrinking-towns", title: "The fastest-shrinking towns in Japan" },
  { slug: "tokyo-wards", title: "Tokyo's 23 wards, compared" },
  { slug: "water-bills", title: "Why water bills differ 8x across Japan" },
] as const;

const REPRESENTATIVE_SLUGS = new Set<string>(REPRESENTATIVE_EN.map((r) => r.slug));

/** 各ページから案内する代表ガイド(話題の近い順に3本。自ページは含めない) */
const AFFINITY: Record<string, string[]> = {
  akiya: ["shrinking-towns", "furusato-hometown-tax", "income-and-population"],
  "biggest-cities": ["tokyo-wards", "income-and-population", "shrinking-towns"],
  "birth-rate-future-population": ["shrinking-towns", "foreign-residents", "healthcare-access"],
  "cheapest-land": ["akiya", "furusato-hometown-tax", "shrinking-towns"],
  "company-towns": ["tokyo-wards", "income-and-population", "foreign-residents"],
  "daytime-population": ["tokyo-wards", "income-and-population", "shrinking-towns"],
  "emptiest-places": ["shrinking-towns", "akiya", "healthcare-access"],
  "farming-towns": ["furusato-hometown-tax", "akiya", "income-and-population"],
  "fiscal-health": ["furusato-hometown-tax", "income-and-population", "water-bills"],
  "foreign-residents": ["shrinking-towns", "birth-rate-future-population", "income-and-population"],
  "furusato-hometown-tax": ["akiya", "income-and-population", "shrinking-towns"],
  "future-2050": ["shrinking-towns", "birth-rate-future-population", "foreign-residents"],
  "growing-towns": ["shrinking-towns", "foreign-residents", "birth-rate-future-population"],
  "healthcare-access": ["life-expectancy-income", "shrinking-towns", "water-bills"],
  "hidden-gems": ["akiya", "shrinking-towns", "tokyo-wards"],
  "highest-towns": ["akiya", "water-bills", "shrinking-towns"],
  "income-and-population": ["foreign-residents", "birth-rate-future-population", "tokyo-wards"],
  "island-villages": ["akiya", "healthcare-access", "shrinking-towns"],
  "life-expectancy": ["life-expectancy-income", "healthcare-access", "water-bills"],
  "life-expectancy-future-population": ["life-expectancy-income", "birth-rate-future-population", "shrinking-towns"],
  "life-expectancy-income": ["healthcare-access", "income-and-population", "water-bills"],
  "most-expensive-land": ["tokyo-wards", "akiya", "income-and-population"],
  "municipal-savings": ["furusato-hometown-tax", "water-bills", "income-and-population"],
  "names-trivia": ["tokyo-wards", "akiya", "shrinking-towns"],
  "oldest-towns": ["healthcare-access", "shrinking-towns", "birth-rate-future-population"],
  "recycling-champions": ["water-bills", "akiya", "shrinking-towns"],
  "richest-towns": ["income-and-population", "tokyo-wards", "furusato-hometown-tax"],
  "safest-towns": ["healthcare-access", "tokyo-wards", "shrinking-towns"],
  "shrinking-towns": ["foreign-residents", "birth-rate-future-population", "income-and-population"],
  "tokyo-wards": ["income-and-population", "foreign-residents", "akiya"],
  "water-bills": ["healthcare-access", "shrinking-towns", "furusato-hometown-tax"],
  "youngest-towns": ["birth-rate-future-population", "foreign-residents", "healthcare-access"],
};

export default function RepresentativeLinks({ current }: { current: string }) {
  const slugs = (AFFINITY[current] ?? ["shrinking-towns", "akiya", "tokyo-wards"]).filter(
    (s) => s !== current && REPRESENTATIVE_SLUGS.has(s)
  );
  const items = slugs
    .map((s) => REPRESENTATIVE_EN.find((r) => r.slug === s))
    .filter((r): r is (typeof REPRESENTATIVE_EN)[number] => r != null);

  return (
    <p style={{ fontSize: 15.5, lineHeight: 1.9, color: "#374151", marginBottom: 0 }}>
      More in English:{" "}
      {items.map((r, i) => (
        <span key={r.slug}>
          {i > 0 ? " · " : ""}
          <Link
            prefetch={false}
            href={`/en/${r.slug}`}
            style={{ color: "#2563eb", textDecoration: "underline" }}
          >
            {r.title}
          </Link>
        </span>
      ))}
      {" · "}
      <Link prefetch={false} href="/en" style={{ color: "#2563eb", textDecoration: "underline" }}>
        All English guides
      </Link>
    </p>
  );
}
