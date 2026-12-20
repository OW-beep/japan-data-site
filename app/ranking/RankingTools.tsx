/**
 * ランキングページ末尾の道具(全件検索・絞り込み・CSV)のサーバー側ラッパー。
 * slug は COMMENTARY のキー、農業品目は "agri-<品目>"。
 * 全件データ自体はここでは埋め込まず、静的JSON/CSV
 * (/ranking/data/<slug>.json|.csv)への導線だけを置く。
 */
import { getAgriToolData, getRankingToolData } from "@/lib/rankingData";
import RankingToolsClient from "./RankingToolsClient";

export default function RankingTools({ slug }: { slug: string }) {
  const data = slug.startsWith("agri-")
    ? getAgriToolData(slug.slice("agri-".length))
    : getRankingToolData(slug);
  if (!data || data.rows.length === 0) return null;
  return (
    <RankingToolsClient
      dataSlug={data.slug}
      metricName={data.metricName}
      unit={data.unit}
      digits={data.digits}
      scope={data.scope}
      coverage={data.coverage}
      totalCount={data.rows.length}
    />
  );
}
