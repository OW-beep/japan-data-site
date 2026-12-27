/**
 * 母数・件数の整合性チェック。
 *
 * 双葉町(07546)追加で母数が1,740→1,741市区町村、財政1,717→1,718団体に
 * 変わった際、旧母数の表記が各所に残って不整合になった再発防止。
 * 分析対象が本当に異なる箇所(2020→2025年増減など双葉町を含められない
 * 集計)は、下の許可リストに理由付きで登録し、それ以外の旧母数表記と
 * 文字化け(U+FFFD)をエラーにする。許可リストのファイルに旧母数表記が
 * もう無ければ、不要な許可としてエラーにする(許可の放置防止)。
 *
 *   npm run check:consistency
 */
import fs from "node:fs";
import path from "node:path";

// 旧母数表記が正しいファイルと、その理由。
// いずれも「全1,741のうち対象1,740」である旨と除外理由を本文・説明文に
// 明記済みのものだけを残す。明記できないものは許可しない。
const ALLOW_OLD_BASE: Record<string, string> = {
  "app/articles/income-population-analysis/page.tsx":
    "2020→2025年増減の対象1,740(双葉町は2020年国勢調査人口が0で増減率が定義できない。除外理由を明記済み)",
  "app/articles/foreign-population-cross-analysis/page.tsx":
    "2020→2025年増減の対象1,740(双葉町は2020年国勢調査人口が0で増減率が定義できない。除外理由を明記済み)",
  "app/articles/fund-per-capita-analysis/page.tsx":
    "旧版の対象1,740団体という訂正経緯の説明としてのみ残る(v51で双葉町と特定し全1,741で再計算済み)",
  "app/en/growing-towns/page.tsx":
    "2020→2025年増減の対象1,740(双葉町除外の理由を明記済み)",
  "app/en/shrinking-towns/page.tsx":
    "2020→2025年増減の対象1,740(双葉町除外の理由を明記済み)",
  "app/en/income-and-population/page.tsx":
    "2020→2025年増減の対象1,740(双葉町除外の理由を明記済み)",
  "app/en/foreign-residents/page.tsx":
    "2020→2025年増減の対象1,740(双葉町除外の理由を明記済み)",
  "app/en/emptiest-places/page.tsx":
    "2020年国勢調査人口密度の対象1,740(双葉町は2020年人口が0で除外する旨を明記済み)",
  "app/en/page.tsx": "上記英語記事の説明文の引用(対象1,740と除外理由を明記済み)",
  "lib/articleDataNotes.ts":
    "統一表示の母数欄で対象1,740と除外理由(双葉町を除く/基金は両データがそろう団体)を明記済み",
  "lib/articles.ts": "上記記事の登録title/desc(対象1,740と除外理由を明記済み)",
  "app/reports/page.tsx":
    "PDFサンプル本体に記載された財政健全度の母数1,717団体(制作時点の実物表記。サイト本体の母数1,718・ランキング母数1,552との違いを本文に明記済み。v53で実物と一致させた)",
  "app/ranking/doctors/page.tsx":
    "医師数ランキングの実母数1,740(分母は2020年国勢調査人口で、人口0の双葉町を除く旨を本文に明記済み)",
  "lib/dataSources.ts":
    "医師数ランキングの実母数1,740の出典表示(双葉町除外と分母の基準年を明記済み)",
  "app/methodology/page.tsx":
    "母数の定義一覧として1,740(双葉町除外)と1,717(PDFサンプル制作時点)の定義・除外理由を明記済み",
  "app/articles/education-expense-migration-cross-analysis/page.tsx":
    "子ども人口0の双葉町を除く対象1,740(除外理由を本文に明記済み)",
  "scripts/checkConsistency.ts": "このスクリプト自身の説明文",
};

const OLD_PATTERNS = [/1,740/g, /1740自治体/g, /1,717/g];
const problems: string[] = [];
const seenAllowed = new Set<string>();

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) return walk(p);
    return /\.(tsx|ts)$/.test(d.name) ? [p] : [];
  });
}

for (const dir of ["app", "components", "lib", "scripts"]) {
  for (const file of walk(path.join(process.cwd(), dir))) {
    const rel = path.relative(process.cwd(), file);
    const src = fs.readFileSync(file, "utf-8");
    if (src.includes("\uFFFD")) problems.push(`${rel}: 文字化け(U+FFFD)があります`);
    const hits = OLD_PATTERNS.flatMap((re) => src.match(re) ?? []);
    if (rel in ALLOW_OLD_BASE) {
      seenAllowed.add(rel);
      if (hits.length === 0) {
        problems.push(
          `${rel}: 許可リストにあるが旧母数表記がもうありません(許可を削除してください)`
        );
      }
      continue;
    }
    if (hits.length > 0) {
      problems.push(
        `${rel}: 旧母数表記「${hits[0]}」が${hits.length}件残っています(正しければ理由付きで許可リストへ)`
      );
    }
  }
}

for (const rel of Object.keys(ALLOW_OLD_BASE)) {
  if (!seenAllowed.has(rel)) {
    problems.push(`${rel}: 許可リストにあるがファイルが見つかりません(許可を削除してください)`);
  }
}

if (problems.length === 0) {
  console.log("整合性チェックOK(旧母数の残存なし・文字化けなし・不要な許可なし)");
} else {
  console.error(`整合性チェック: ${problems.length}件の問題があります`);
  for (const p of problems) console.error(" - " + p);
  process.exit(1);
}
