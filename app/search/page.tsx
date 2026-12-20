import SearchBox from "@/components/SearchBox";

export const metadata = {
  alternates: { canonical: "/search" },
  robots: { index: false, follow: true },
  title: "自治体検索",
  description: "全国1741自治体を検索できます。",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  // トップの検索ボックス(/search?q=...)から来たときは、入力済みの状態で表示する
  const { q } = await searchParams;
  const initialQuery = (q ?? "").slice(0, 50);

  return (
    <main
      style={{
        maxWidth: 900,
        margin: "0 auto",
        padding: "28px 24px",
      }}
    >
      <h1
        style={{
          fontSize: 42,
          marginBottom: 30,
        }}
      >
        🔍 自治体検索
      </h1>

      <p
        style={{
          color: "#666",
          marginBottom: 30,
          lineHeight: 1.8,
        }}
      >
        市区町村名を入力すると、
        該当する自治体を検索できます。
      </p>

      <SearchBox initialQuery={initialQuery} />
    </main>
  );
}