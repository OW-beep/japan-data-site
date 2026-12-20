/**
 * ランキング全件データの静的配信(v51 道具化)。
 * /ranking/data/<slug>.csv と /ranking/data/<slug>.json
 * (農業品目は /ranking/data/agri-<品目>.csv / .json で上位100件)
 *
 * generateStaticParams + force-static でビルド時に全ファイル生成するため、
 * アクセス時の関数実行はない。ページ本体は道具を開いたときに JSON を
 * 1回だけ取得し、CSV はこの静的ファイルへの直接リンクで配る。
 */
import {
  getRankingDataByFileName,
  rankingDataFileNames,
  rankingDataToCsv,
} from "@/lib/rankingData";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return rankingDataFileNames().map((file) => ({ file }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> }
) {
  const { file } = await params;
  const found = getRankingDataByFileName(file);
  if (!found) return new Response("Not found", { status: 404 });
  const { data, format } = found;
  if (format === "csv") {
    return new Response(rankingDataToCsv(data), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${file}"`,
      },
    });
  }
  return Response.json(data);
}
