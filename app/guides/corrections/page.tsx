import type { Metadata } from "next";
import Link from "next/link";
import { wrap, h1, h2, p, ul, ol, link, card, tableWrap, table, th, td, GuideNav } from "../shared";

export const metadata: Metadata = {
  alternates: { canonical: "/guides/corrections" },
  title: "訂正・活用報告と反映履歴｜ガイドの誤り指摘の受け付けと反映記録",
  description:
    "目的別ガイドへの訂正指摘と活用報告の受け付け方法、確認から本文反映までの流れ、反映履歴の置き場所。指摘には対象URL・該当箇所・根拠となる公式情報のURLを添えてください。",
};

/**
 * 反映履歴の単一の置き場所。訂正を本文へ反映したら、ここへ1行追加する。
 * まだ反映記録がない間は、空であることをそのまま表示する(実績の捏造をしない)。
 */
const REFLECTIONS: { date: string; page: string; href: string; summary: string }[] = [
  { date: "2026-12-17", page: "自治体の貯金1人あたり分析(編集部点検)", href: "/articles/fund-per-capita-analysis", summary: "対象外だった1団体が福島県・双葉町と特定できたため、全1,741団体で再計算し、1位を双葉町1人あたり2,078万円に訂正。訂正の経緯を記事内に明記しました。" },
  { date: "2026-12-17", page: "全記事・自治体ページ(編集部点検)", href: "/methodology", summary: "双葉町追加で母数が市区町村1,741・財政1,718に変わったため、旧母数の表記を全ページで統一し、自動チェック(scripts/checkConsistency.ts)で再発を検出できるようにしました。" },
  { date: "2026-12-17", page: "歯科医師・病院などのランキング(編集部点検)", href: "/methodology", summary: "「0人は割合が計算できないため対象外」という除外理由の説明が誤りだったため、正確な理由に書き直しました。" },
];

export default function Page() {
  return (
    <main style={wrap}>
      <h1 style={h1}>訂正・活用報告と反映履歴</h1>
      <p style={p}>
        ガイドの数値・出典・手順は、統計の更新や制度変更で古くなることがあります。
        誤りに気づいた読者からの指摘を本文へ反映し、その記録をこのページに残すための
        受け付け窓口と履歴です。あわせて、実際に候補を絞ってみた活用報告
        (効いた条件・合わなかった条件)も受け付け、条件設定の説明の改善に使います。
      </p>

      <h2 style={h2}>指摘・報告の送り方</h2>
      <p style={p}>
        <Link prefetch={false} href="/contact" style={link}>お問い合わせページ</Link>
        から、次の3点を添えて送ってください。
      </p>
      <ul style={ul}>
        <li>対象ページのURLと、該当箇所(見出し名や数値)</li>
        <li>何がどう違うか(訂正の場合は、正しい値や制度内容)</li>
        <li>根拠となる公式情報のURL(自治体・省庁の公表資料が確実です)</li>
      </ul>
      <p style={p}>
        活用報告の場合は、使ったガイド名、置いた条件、残った候補の数、
        最終確認で分かったことを書いてください。氏名・住所など個人が特定される
        情報は送らないでください。報告内容をそのまま公開することはありません。
      </p>

      <h2 style={h2}>確認から反映までの流れ</h2>
      <ol style={ol}>
        <li>指摘内容を、添えられた公式情報と当サイトの元データで照合します。</li>
        <li>誤り・古さが確認できれば、該当ガイド(または記事)の本文を修正します。</li>
        <li>修正した日付・対象ページ・内容の要約を、下の反映履歴へ1行追加します。</li>
        <li>活用報告は、個人が特定される情報を除いたうえで、条件の置き方の説明や
          編集部の絞り込み記録の見直し材料にします。報告そのものを実績として
          掲載することはしません。</li>
      </ol>

      <h2 style={h2}>反映履歴</h2>
      {REFLECTIONS.length === 0 ? (
        <div style={card}>
          <p style={{ ...p, marginBottom: 0 }}>
            この仕組みを置いた時点では、まだ反映記録はありません。
            最初の訂正反映があった時点で、ここに日付・対象ページ・要約を記録します。
          </p>
        </div>
      ) : (
        <div style={tableWrap}>
          <table style={table}>
            <thead>
              <tr><th style={th}>反映日</th><th style={th}>対象ページ</th><th style={th}>反映内容の要約</th></tr>
            </thead>
            <tbody>
              {REFLECTIONS.map((r, i) => (
                <tr key={i}>
                  <td style={td}>{r.date}</td>
                  <td style={td}><Link prefetch={false} href={r.href} style={link}>{r.page}</Link></td>
                  <td style={{ ...td, whiteSpace: "normal" }}>{r.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <GuideNav current="/guides/corrections" />
    </main>
  );
}
