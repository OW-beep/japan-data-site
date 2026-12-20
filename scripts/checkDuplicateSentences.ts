/**
 * ランキング本文の「同一ページ内の完全重複文」チェック(v52で既定を20字に下げた)。
 *
 * app/ranking/**\/page.tsx ごとに、本文・メタ情報に現れる文(「。」区切り)を
 * 抽出し、同じ文が2回以上現れるものを報告する。編集段落を増厚した際に
 * 既存段落の文をそのまま繰り返す事故を防ぐためのもの。
 *
 * 使い方: npm run check:duplicates [-- --min=20]
 *   --min  重複とみなす最小文字数(既定20。短い定型文の繰り返しも拾う)
 * 重複があれば終了コード1、なければ0。
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();
const rankingDir = join(root, "app", "ranking");
const minArg = process.argv.find((a) => a.startsWith("--min="));
const MIN_LENGTH = minArg ? Number(minArg.slice("--min=".length)) : 20;

function pageFiles(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...pageFiles(p));
    else if (name === "page.tsx") out.push(p);
  }
  return out;
}

/**
 * ソースから文を取り出す。
 * コメントを除き、空白を詰めて「。」で割り、コード記号より後ろの
 * テキスト部分だけを文とみなす(JSXテキストと文字列リテラルの両方が対象)。
 */
export function extractSentences(source: string): string[] {
  const withoutComments = source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/[^\n]*/g, "");
  const compact = withoutComments.replace(/\s+/g, "");
  const sentences: string[] = [];
  for (const part of compact.split("。")) {
    const tail = part.split(/[<>{}`;=\[\]]/).pop() ?? "";
    const sentence = tail.replace(/^["'、・:：()（）]+|["'、・:：()（）]+$/g, "");
    if (sentence) sentences.push(`${sentence}。`);
  }
  return sentences;
}

let dupFiles = 0;
let dupSentences = 0;
for (const file of pageFiles(rankingDir).sort()) {
  const sentences = extractSentences(readFileSync(file, "utf8")).filter(
    (s) => s.length >= MIN_LENGTH
  );
  const counts = new Map<string, number>();
  for (const s of sentences) counts.set(s, (counts.get(s) ?? 0) + 1);
  const dups = [...counts.entries()].filter(([, n]) => n > 1);
  if (dups.length === 0) continue;
  dupFiles += 1;
  dupSentences += dups.length;
  console.log(`\n${relative(root, file)}: ${dups.length}文が重複`);
  for (const [sentence, n] of dups) {
    console.log(`  x${n} (${sentence.length}字) ${sentence}`);
  }
}

if (dupSentences > 0) {
  console.log(
    `\nNG: ${dupFiles}ファイルで${dupSentences}文が同一ページ内に完全重複しています(${MIN_LENGTH}字以上)。`
  );
  process.exit(1);
}
console.log(
  `OK: ランキング本文に同一ページ内の完全重複文はありません(${MIN_LENGTH}字以上)。`
);
