import Link from "next/link";
import { getCityDeepLinks, CITY_DEEP_LINKS_CHECKED_AT } from "@/lib/cityDeepLinks";
import type { Insight } from "@/lib/cityInsight";

/**
 * 公式計画で確かめる観点(v53)。
 * 統計の数値だけでは判断できない部分を、その自治体の実数値から
 * 「公式資料のどこを見ればよいか」に変換して示す。観点は数値の水準で
 * 切り替わるため自治体ごとに組み合わせが異なり、文中の数値はすべて
 * このページと同じ令和7年国勢調査ベースの実数値。
 * あわせて、公式サイト内の計画・防災・交通ページへの深リンク
 * (lib/cityDeepLinks.ts、到達確認済み)と訂正・活用報告の導線を置く。
 */
export default function CityOfficialCheck({
  code,
  cityName,
  insight,
}: {
  code: string;
  cityName: string;
  insight: Insight | null;
}) {
  const deepLinks = getCityDeepLinks(code);
  if (!insight && deepLinks.length === 0) return null;

  const checks: string[] = [];
  if (insight) {
    const ch = insight.popChangePct;
    if (ch >= 1) {
      checks.push(
        `人口は2020→2025年で${ch.toFixed(1)}%増えています。増えた受け皿がどの地区の住宅開発か、保育・学校の定員が追いついているかは、総合計画の人口推計と子ども・子育て支援事業計画の量の見込みで確かめるのが確実です。`
      );
    } else if (ch <= -3) {
      checks.push(
        `人口は2020→2025年で${Math.abs(ch).toFixed(1)}%減っています。学校・公共施設の統廃合や路線バスの再編が計画にどう位置付けられているかは、公共施設等総合管理計画と地域公共交通計画で確認できます。減り方そのものより、施設と交通の将来像が示されているかが判断材料になります。`
      );
    } else {
      checks.push(
        `人口の2020→2025年の変化は${ch > 0 ? "+" : ""}${ch.toFixed(1)}%で、大きな増減ではありません。総合計画が想定する将来人口とこの実績のずれを見ると、計画の前提が現実に合っているかどうかを判断できます。`
      );
    }
    if (insight.elderlyRate >= insight.elderlyNat + 3) {
      checks.push(
        `高齢化率${insight.elderlyRate.toFixed(1)}%は全国平均${insight.elderlyNat.toFixed(1)}%を上回ります。介護保険事業計画・高齢者保健福祉計画で、施設整備と在宅サービスの量の見込みがこの水準に合わせて置かれているかを確認してください。`
      );
    } else if (insight.childRate >= insight.childNat + 1) {
      checks.push(
        `子ども人口割合${insight.childRate.toFixed(1)}%は全国平均${insight.childNat.toFixed(1)}%より高めです。保育の待機児童の有無と学童保育の定員は、子ども・子育て支援事業計画の需給計画で確かめられます。割合の高さと受け皿の厚さは別々に見る必要があります。`
      );
    }
    if (insight.financeIndex != null && insight.financeIndex < 0.5) {
      checks.push(
        `財政力指数は${insight.financeIndex.toFixed(2)}です。単年の指数だけでなく、中期財政計画や財政運営方針で市債残高と基金残高が増える方向か減る方向かを見ると、行政サービスの持続可能性を判断しやすくなります。`
      );
    } else if (insight.financeIndex != null && insight.financeIndex >= 1) {
      checks.push(
        `財政力指数は${insight.financeIndex.toFixed(2)}で、普通交付税の不交付水準にあります。財源に余裕がある分、子育て・医療費助成など単独事業がどこまで手厚いかは、総合計画の施策と予算資料で具体的に比べられます。`
      );
    }
    if (insight.density != null && insight.density >= 3000) {
      checks.push(
        `人口密度は1km²あたり約${Math.round(insight.density).toLocaleString()}人です。住む住所単位では、ハザードマップで浸水想定区域と避難所までの距離を、都市計画図で用途地域を確認するのが先です。密度の高さは利便性と災害時の避難の難しさの両方に効きます。`
      );
    } else if (insight.density != null && insight.density < 500) {
      checks.push(
        `人口密度は1km²あたり約${Math.round(insight.density).toLocaleString()}人です。車を持たない生活が成り立つかは、地域公共交通計画の路線再編方針と、実際の時刻表・通院先までの移動時間で確かめてください。`
      );
    }
  }

  return (
    <section
      style={{
        background: "#fff",
        border: "1px solid #e5e7eb",
        borderRadius: 18,
        padding: 34,
        marginBottom: 40,
      }}
    >
      <h2 style={{ fontSize: 26, fontWeight: 800, marginBottom: 18 }}>
        {cityName}の数字を、公式計画で確かめる
      </h2>
      {checks.map((c, i) => (
        <p key={i} style={{ lineHeight: 2, color: "#374151", marginBottom: 12 }}>
          {c}
        </p>
      ))}
      {deepLinks.length > 0 && (
        <p style={{ lineHeight: 2, color: "#374151", marginBottom: 12 }}>
          公式サイト内の確認先:{" "}
          {deepLinks.map((l, i) => (
            <span key={l.url}>
              {i > 0 && "、"}
              <a
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "#2563eb" }}
              >
                {l.label}
              </a>
            </span>
          ))}
          （{CITY_DEEP_LINKS_CHECKED_AT.replace(/-/g, "/")}に到達確認。公式サイトの改組でURLが変わることがあります）
        </p>
      )}
      <p style={{ fontSize: 14, lineHeight: 1.9, color: "#6b7280", marginBottom: 0 }}>
        このページの数値・出典に誤りや古さを見つけた場合、また実際に候補を絞って
        役立った・合わなかった条件があれば、
        <Link prefetch={false} href="/guides/corrections" style={{ color: "#2563eb" }}>
          訂正・活用報告と反映履歴
        </Link>
        の窓口からお知らせください。確認できた訂正は本文へ反映し、反映内容と日付を
        同ページに残します（現時点の反映記録の有無も同ページに正直に表示しています）。
      </p>
    </section>
  );
}
