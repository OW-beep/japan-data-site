import Link from "next/link";
import { notFound } from "next/navigation";

import { getCity } from "@/lib/getCity";
import { getCities } from "@/lib/getCities";
import { getCities2025, getCity2025 } from "@/lib/city2025";
import { getCityRanking } from "@/lib/getCityRanking";

import Breadcrumb from "@/components/Breadcrumb";
import JsonLd from "@/components/JsonLd";
import RelatedArticles from "@/components/RelatedArticles";

import CitySummary from "@/components/city/CitySummary";
import CityPositionVisual from "@/components/city/CityPositionVisual";
import FunabashiDeepDive from "@/components/city/FunabashiDeepDive";
import CityLocationMap from "@/components/city/CityLocationMap";
import CityStats from "@/components/city/CityStats";
import CityFuture from "@/components/city/CityFuture";
import CityIncome from "@/components/city/CityIncome";
import CityPrefectureContext from "@/components/city/CityPrefectureContext";
import CityLifeExpectancy from "@/components/city/CityLifeExpectancy";
import CityWards from "@/components/city/CityWards";
import CityHighlights from "@/components/city/CityHighlights";
import CityRanking from "@/components/city/CityRanking";
import NearbyCities from "@/components/city/NearbyCities";
import CityCompare from "@/components/city/CityCompare";
import CityNextSteps from "@/components/city/CityNextSteps";
import RelatedRankings from "@/components/city/RelatedRankings";
import CityNarrative from "@/components/city/CityNarrative";
import CityProfileAnalysis from "@/components/city/CityProfileAnalysis";
import CityUniqueInsight from "@/components/city/CityUniqueInsight";
import CityCrossLens from "@/components/city/CityCrossLens";
import { getCityExternalContext } from "@/lib/cityExternalContext";
import CityOfficialCheck from "@/components/city/CityOfficialCheck";
import { shouldShowCityFurusato } from "@/lib/cityAffiliatePolicy";
import CityReportSample from "@/components/city/CityReportSample";
import CityStrengths from "@/components/city/CityStrengths";
import CityFurusato from "@/components/city/CityFurusato";
import { getCityInsight } from "@/lib/cityInsight";
import { isDesignatedCityWard } from "@/lib/municipalities";
import { isCityIndexable, CITY_INDEX_MIN_POP } from "@/lib/indexPolicy";

type Props = {
  params: Promise<{
    code: string;
  }>;
};

/**
 * ビルドで先に作るのは、index対象のページ(人口15万人以上。lib/indexPolicy.ts)だけ。
 * それ以外のページ(noindexの小さな自治体・政令市の区)は、最初にアクセスされたときに作って
 * キャッシュする(dynamicParams の既定どおり)。ビルド時間を短くするための設定。
 */
export async function generateStaticParams() {
  return getCities()
    .filter((city) => isCityIndexable(city.code))
    .map((city) => ({
      code: city.code,
    }));
}

export async function generateMetadata({
  params,
}: Props) {
  const { code } = await params;

  const city = getCity(code);

  if (!city) return {};

  const ins = getCityInsight(code);
  const pref0 = city.name.split(" ")[0];
  const short0 = city.name.split(" ").slice(1).join(" ") || city.name;
  const indexable = isCityIndexable(code);

  // タイトルは「答え先行」にする:「○○市 人口」で検索した人が、タイトルだけで
  // 人口そのものと全国・県内の順位まで分かる形にする(v22・CTR改善)。
  // 数字は getCityInsight(ページ本文と同じ令和7年国勢調査ベース)から取る。
  // 2025年データが使えない自治体(ins がない/2020年ベース)では、従来の形式にフォールバックする。
  const title =
    ins && ins.use2025
      ? `${short0}の人口は${ins.pop.toLocaleString()}人【2025年国勢調査】全国${ins.popRank}位・${pref0}内${ins.popRankInPref}位`
      : ins
        ? `${short0}(${pref0})の人口・面積・財政力指数【最新】`
        : `${city.name}の人口・面積・人口密度`;
  const description =
    ins && ins.use2025
      ? `${city.name}の人口は${ins.pop.toLocaleString()}人(2020年比${ins.popChangePct > 0 ? "+" : ""}${ins.popChangePct.toFixed(1)}%、全国${ins.popRank}位・${pref0}内${ins.popRankInPref}位)。高齢化率${ins.elderlyRate.toFixed(1)}%、子ども割合${ins.childRate.toFixed(1)}%${ins.financeIndex != null ? `、財政力指数${ins.financeIndex.toFixed(2)}` : ""}。面積・人口密度・財政力指数と全国順位を掲載。`
      : ins
        ? `${city.name}の人口は${ins.pop.toLocaleString()}人(2020年比${ins.popChangePct > 0 ? "+" : ""}${ins.popChangePct.toFixed(1)}%、全国${ins.popRank}位)。高齢化率${ins.elderlyRate.toFixed(1)}%、子ども割合${ins.childRate.toFixed(1)}%。面積・人口密度・財政力指数と全国順位を掲載。`
        : `${city.name}の人口・面積・人口密度・出生率・高齢化率などを掲載しています。`;

  return {
    title,
    description,
    alternates: { canonical: `/city/${code}` },
    // 段階的にindexする(lib/indexPolicy.ts)。対象は人口 ${CITY_INDEX_MIN_POP.toLocaleString()} 人以上の市・特別区と、アフィリエイトを載せているページ。
    // それ以外と政令指定都市の区は、薄いページと判断されないよう noindex のまま。
    // follow: true でクロール導線とリンク評価は維持する。
    robots: indexable ? { index: true, follow: true } : { index: false, follow: true },
  };
}

export default async function Page({
  params,
}: Props) {
  const { code } = await params;

  // ページに出す数字は令和7年国勢調査にそろえた版(lib/city2025.ts)。取れていなければ令和2年のまま
  const city = getCity2025(code) ?? getCity(code);

  if (!city) {
    notFound();
  }

  const ranking = getCityRanking(code);

  const insight = getCityInsight(code);
  const indexable = isCityIndexable(city.code);
  // index対象277自治体すべての外部文脈段落(v50で上位100件、v51で277件へ拡張。lib/cityExternalContext.ts)
  const externalContext = getCityExternalContext(city.code);

  const allCities = getCities2025();

  const pref = city.name.split(" ")[0];
  const cityName = city.name.replace(pref, "").trim();

  // 政令指定都市の区は自治体ではないので、「他の自治体」の一覧からは除く
  // (判定は lib/municipalities.ts の isDesignatedCityWard: 名前が3語に分かれる行)。
  // あわせて東京都特別区部の集計行も除く。
  const nearbyCities = allCities
  .filter((c) => c.name.startsWith(pref))
  .filter((c) => c.code !== city.code)
  .filter((c) => !isDesignatedCityWard(c.name))
  .filter((c) => c.name.trim() !== "東京都 特別区部")
  .sort((a, b) => b.population - a.population)
  .slice(0, 8)
  .map((c) => ({
    code: c.code,
    name: c.name.replace(pref, "").trim(),
  }));

  const isRealMunicipality = (name: string) =>
    name.trim().split(/\s+/).length === 2 &&
    name.trim() !== "東京都 特別区部";

  const similarPopulationCities = allCities
    .filter(
      (c) =>
        c.code !== city.code &&
        isRealMunicipality(c.name) &&
        c.population > 0
    )
    .sort(
      (a, b) =>
        Math.abs(a.population - city.population) -
        Math.abs(b.population - city.population)
    )
    .slice(0, 4)
    .map((c) => ({
      code: c.code,
      name: c.name,
      population: c.population,
    }));

  return (
    <main
      style={{
        maxWidth: 1100,
        margin: "0 auto",
        padding: "40px 24px 80px",
      }}
    >
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Place",
          name: city.name,
        }}
      />

      <Breadcrumb
        items={[
          {
            name: "ホーム",
            href: "/",
          },
          {
            name: pref,
            href: `/prefecture/${encodeURIComponent(pref)}`,
          },
          {
            name: cityName,
            href: `/city/${city.code}`,
          },
        ]}
      />

      <h1
        style={{
          fontSize: 44,
          fontWeight: 800,
          marginBottom: 30,
        }}
      >
        {city.name}
      </h1>

      <CitySummary city={city} />

      {/* v56: 順位表より先に、その街固有の掛け合わせと読み解きを置く */}
      {indexable && city.code !== "12204" && <CityCrossLens code={city.code} />}
      {indexable && city.code !== "12204" && (
        <CityUniqueInsight code={city.code} />
      )}

      <CityLocationMap
        code={city.code}
        prefecture={pref}
        cityName={cityName}
        area={city.area ?? null}
        density={city.populationDensity ?? null}
      />

      {insight && <CityPositionVisual insight={insight} />}

      {/* 船橋市(12204)だけの特設「深掘り分析」。ほかの自治体ページには表示しない */}
      {city.code === "12204" && <FunabashiDeepDive />}

      {/* index対象では、際立つ指標・人口密度・財政力指数の順位を繰り返す段落を省く。
          その分は下の CityUniqueInsight(同規模比較の固有の読み解き)が担う */}
      <CityNarrative code={city.code} compact={indexable} />

      {/* index対象の自治体だけ、タイプ判定つきの「プロフィール分析」を追加する(テンプレ感の解消)。
          船橋市は専用の深掘りがあるため除く */}
      {indexable && city.code !== "12204" && (
        <CityProfileAnalysis code={city.code} />
      )}

      {/* 外部文脈(v50・v51): index対象277自治体すべてに、交通結節点・主要産業・
          災害特性・医療/教育拠点・近隣との役割分担など、その自治体固有の
          事実を出典付きで示す。統計の読み解きだけでは分からない
          「その街の成り立ちと役割」を補う段落 */}
      {externalContext && (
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
            {cityName}の成り立ちと役割
          </h2>
          <p style={{ lineHeight: 2, color: "#374151" }}>
            {externalContext.body}
          </p>
          <p
            style={{
              fontSize: 13,
              color: "#6b7280",
              lineHeight: 1.9,
              marginTop: 14,
            }}
          >
            出典:{" "}
            {externalContext.sources.map((source, i) => (
              <span key={source.name}>
                {i > 0 && "、"}
                {source.url ? (
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: "#2563eb" }}
                  >
                    {source.name}
                  </a>
                ) : (
                  source.name
                )}
              </span>
            ))}
            の公表情報に基づき、当サイトが要約しました(
            {externalContext.checkedAt.replace(/-/g, "/")}確認)。
          </p>
        </section>
      )}

      {/* 公式計画で確かめる観点と深リンク・訂正導線(v53)。index対象のみ */}
      {indexable && (
        <CityOfficialCheck code={city.code} cityName={cityName} insight={insight} />
      )}

      {/* 無料サンプルレポートがある5自治体だけ、その街のレポートへの案内を出す */}
      <CityReportSample code={city.code} cityName={cityName} />

      <CityStats city={city} />

      <CityFuture code={city.code} name={city.name} actual2025={city.population} />

      <CityIncome code={city.code} name={city.name} population={city.population} />

      {/* 県内での位置づけ(課税所得・将来人口・ふるさと納税・昼夜間人口の県内順位と
          県内中央値との差)。区ページでは不動産価格と法人の動きに読み替える。v37で追加 */}
      <CityPrefectureContext code={city.code} />

      {/* 平均寿命(令和2年市区町村別生命表)。値がある自治体だけ表示。v38で追加 */}
      <CityLifeExpectancy code={city.code} />

      <CityWards cityFullName={city.name} />

      {/* index対象では、順位を文章で繰り返す CityHighlights を省く(v51)。
          順位は冒頭要約・数字で読む・順位表で示しており、同じ順位の反復は
          テンプレート感の要因になるため。noindexページでは従来どおり出す */}
      {!indexable && (
        <CityHighlights city={city} ranking={ranking?.summary} />
      )}

      <CityRanking
        national={ranking?.national ?? []}
        prefecture={ranking?.prefecture ?? []}
      />

      <NearbyCities
        prefecture={pref}
        cities={nearbyCities}
      />

      <CityCompare
        city={city}
        summary={ranking?.summary}
        similarCities={similarPopulationCities}
      />

      {/* 読んだ後の「次の一歩」導線(比較・ランキング・県内一覧・レポート)。v35で追加 */}
      <CityNextSteps code={city.code} cityName={cityName} pref={pref} />

      <RelatedRankings
        prefecture={pref}
      />

      <RelatedArticles />

      {/* 引っ越しアフィリエイトは自治体ページから外した(v50)。
          自治体ページの検索意図は人口・財政などのデータ確認が中心で、
          人口増加と引っ越し検討は直接結びつかないため。
          引っ越し文脈が強い移住ガイド記事・比較ページ側の moving 枠に集約する。
          判断理由の詳細は lib/cityAffiliatePolicy.ts */}

      {/* 楽天返礼品ブロックはページ最下部近くに置く(v49)。表示は3点まで(LazyGifts)。
          v50でさらに限定: CityStrengths は農業産出額の品目別全国30位以内が
          ある自治体だけ(分析本文と一体)、CityFurusato はふるさと納税受入額
          全国20位以内の自治体だけ(lib/cityAffiliatePolicy.ts)。
          強みがある自治体では CityFurusato 側では出さない(ブロックは1つだけ) */}
      <CityStrengths code={city.code} />
      {shouldShowCityFurusato(city.code) && <CityFurusato code={city.code} />}

      <div
        style={{
          marginTop: 50,
          textAlign: "center",
        }}
      >
        <Link prefetch={false}
          href="/"
          style={{
            color: "#2563eb",
            textDecoration: "none",
            fontWeight: 700,
          }}
        >
          ← トップページへ戻る
        </Link>
      </div>

    </main>
  );
}