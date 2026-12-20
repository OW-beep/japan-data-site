import type { Metadata } from "next";
import Link from "next/link";
import { getMunicipalities2025 } from "@/lib/city2025";
import { getRealEstatePriceRanking } from "@/lib/realEstatePrice";
import {
  wrap, h1, h2, h3, p, ul, ol, link, card, noteBox,
  tableWrap, table, th, td, GuideNav, Checklist, DecisionTable, SourceNote, EditorialLog, PrimarySourceQuote, CorrectionBox,
  fmtInt, fmt1,
} from "../shared";

export const metadata: Metadata = {
  alternates: { canonical: "/guides/vacant-houses-land-prices" },
  title: "空き家・地価で安く住める街を見極める手順｜空き家率の読み方",
  description:
    "空き家率が高い街が安く住める街とは限らない理由と、人口規模・空き家率・地価を重ねる実データの絞り込み例。空き家の内訳、取引価格の読み方、物件単位の最終確認を示します。",
};

export default function Page() {
  const all = getMunicipalities2025();
  const codes = new Set(all.map((c) => c.code));
  const price = new Map(
    getRealEstatePriceRanking()
      .filter((r) => codes.has(r.code))
      .map((r) => [r.code, r])
  );
  const vacantRate = (c: (typeof all)[number]) =>
    c.vacantHouseCount != null && c.totalHousingCount
      ? (c.vacantHouseCount / c.totalHousingCount) * 100
      : null;

  // 絞り込み例(実データで計算): 空き家率の公表対象→空き家率→地価水準
  const step1 = all.filter((c) => c.population >= 30000 && vacantRate(c) != null);
  const step2 = step1.filter((c) => (vacantRate(c) ?? 0) >= 15);
  const step3 = step2.filter((c) => {
    const r = price.get(c.code);
    return (
      r?.landPricePerSqm != null && r.landSampleSize >= 20 && r.landPricePerSqm <= 50000
    );
  });
  const examples = [...step3]
    .sort((a, b) => (vacantRate(b) ?? 0) - (vacantRate(a) ?? 0))
    .slice(0, 10);
  const withVacant = all.filter((c) => vacantRate(c) != null).length;

  return (
    <main style={wrap}>
      <h1 style={h1}>空き家・地価で安く住める街を見極める手順</h1>
      <p style={p}>
        「空き家が多い街なら、安く住めるはず」と考えがちですが、
        空き家率の数字には、市場に出ていない家が大量に含まれます。
        別荘やセカンドハウス、相続で放置された家、賃貸用に空いている部屋。
        これらを分けないまま空き家率の高い街を選ぶと、実際に住める物件が
        見つからないことがあります。このガイドでは、空き家率と地価を
        入口として使い、物件単位の確認まで進む手順を示します。
      </p>

      <h2 style={h2}>空き家率の中身を先にほどく</h2>
      <p style={p}>
        総務省統計局「住宅・土地統計調査」の空き家には、大きく分けて
        二次的住宅(別荘など)、賃貸用・売却用の空き家、その他
        (長期不在や取り壊し予定など)が含まれます。住まい探しで使えるのは
        主に賃貸用・売却用の一部と、自治体の空き家バンクに登録された物件です。
        <Link prefetch={false} href="/ranking/vacant-house" style={link}>
          空き家率ランキング
        </Link>
        の値は内訳を合計した割合なので、「住める物件の多さ」ではなく
        「住宅ストックに占める空きの割合」として読んでください。
        なお空き家率は、市・区と人口1万5千人以上の町村が対象で、
        当サイトでは{fmtInt(withVacant)}自治体に値があります。
        小さな町村に値がないのは、空き家がないからではありません。
      </p>

      <h2 style={h2}>人口・空き家率・地価を重ねた候補</h2>
      <div style={card}>
        <strong>絞り込み例(このページの実データ計算)</strong>
        <ol style={{ ...ol, marginBottom: 0 }}>
          <li>全国{fmtInt(all.length)}市区町村</li>
          <li>
            人口3万人以上で空き家率の公表がある自治体に絞ると{fmtInt(step1.length)}自治体
          </li>
          <li>空き家率15%以上に絞ると{fmtInt(step2.length)}自治体</li>
          <li>
            土地取引価格が1m²あたり5万円以下で取引件数20件以上に絞ると
            {fmtInt(step3.length)}自治体
          </li>
        </ol>
        <p style={{ ...p, marginBottom: 0 }}>
          人口規模の下限を置くのは、買い物・医療・交通の受け皿が
          極端に薄い候補を先に外すためです。田舎暮らし自体が目的で
          人口規模を問わない場合は、下限を下げて
          <Link prefetch={false} href="/data" style={link}>
            CSVデータ
          </Link>
          で絞り直してください。
        </p>
      </div>
      <p style={p}>
        条件を満たす{fmtInt(step3.length)}自治体のうち、空き家率が高い順の
        10自治体です。
      </p>
      <div style={tableWrap}>
        <table style={table}>
          <thead>
            <tr>
              <th style={th}>自治体</th>
              <th style={th}>人口(2025年)</th>
              <th style={th}>空き家率(2023年)</th>
              <th style={th}>空き家数</th>
              <th style={th}>土地価格(円/m²)</th>
              <th style={th}>土地取引件数</th>
            </tr>
          </thead>
          <tbody>
            {examples.map((c) => {
              const r = price.get(c.code);
              return (
                <tr key={c.code}>
                  <td style={td}>
                    <Link prefetch={false} href={`/city/${c.code}`} style={link}>
                      {c.name}
                    </Link>
                  </td>
                  <td style={td}>{fmtInt(c.population)}人</td>
                  <td style={td}>{fmt1(vacantRate(c) ?? 0)}%</td>
                  <td style={td}>{fmtInt(c.vacantHouseCount ?? 0)}戸</td>
                  <td style={td}>{fmtInt(r?.landPricePerSqm ?? 0)}円</td>
                  <td style={td}>{fmtInt(r?.landSampleSize ?? 0)}件</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p style={p}>
        熱海市・北杜市・茅野市・伊東市といった観光・別荘地が上位に並ぶことに
        注目してください。空き家率の高さは、別荘やセカンドハウスの多さを
        反映している面があります。つまりこの表は「安く住める街の順位」ではなく、
        「空き家率の内訳を確認すべき街の入口」です。候補に残すかどうかは、
        空き家バンクの登録件数と実際の物件で決めてください。
      </p>
      <div style={noteBox}>
        <strong>地価の読み方:</strong>
        <Link prefetch={false} href="/ranking/real-estate-price" style={link}>
          不動産取引価格ランキング
        </Link>
        は国土交通省「不動産情報ライブラリ」の直近1年分の取引平均です。
        取引件数が少ない自治体では平均が振れるため、件数を併記しています。
        地価が安くても、建物の状態・接道・上下水道・改修費用で
        総額は大きく変わります。
      </div>

      <PrimarySourceQuote
        source="登米市「第3次登米市空き家等対策計画」(令和8年3月)"
        quote="次回の調査時における空き家の増加率を、今回の増加率（20％）より下回ることを目指します"
        href="https://www.city.tome.miyagi.jp/jyutakutoshi/ijyusienjigyou/documents/akiyakeikaku.pdf"
        reading="同計画では空き家率が平成30年の11.5%から令和5年に14.8%へ上がったことが示され、目標は空き家をなくすことではなく増加率を抑えること、既存の空き家は空き家情報バンク事業を通して活用する方針です。空き家率が高い自治体でも、計画が「増加の抑制」中心なら市場に出る物件が増えるとは限らず、バンクの登録件数と成約の動きを別に確かめる必要があります。"
      />
      <h2 style={h2}>物件の入口は自治体ごとに違う</h2>
      <ul style={ul}>
        <li>
          空き家バンク: 自治体が運営する登録制度があるか、登録物件数と
          成約の実績、利用者登録の条件を確認する。登録が少ない自治体では、
          空き家率が高くても物件に出会えないことがあります。
        </li>
        <li>
          改修・取得の補助: 空き家改修補助や住宅取得補助の有無と条件を
          公式要綱で確認する(
          <Link prefetch={false} href="/guides/relocation-costs" style={link}>
            移住費用で比べる手順
          </Link>
          )。
        </li>
        <li>
          賃貸の供給: 空き家率とは別に、賃貸物件の募集が実際に
          あるかを確認する。賃貸の供給が薄い街では、購入前提になります。
        </li>
        <li>
          生活の受け皿: 買い物・医療・交通をあわせて見る(
          <Link prefetch={false} href="/guides/medical-access" style={link}>
            医療アクセス
          </Link>
          ・
          <Link prefetch={false} href="/guides/transport-car-dependence" style={link}>
            交通・車依存度
          </Link>
          )。家が安くても、車2台が必須なら毎月の費用は増えます。
        </li>
      </ul>

      <h2 style={h2}>物件単位で見る最終確認</h2>
      <Checklist
        items={[
          "空き家バンクの登録物件数と、希望条件に合う物件が実際に存在するか",
          "建物の築年数・耐震性・屋根と水回りの状態、改修費用の見積もり",
          "接道状況と、車の駐車・冬期の除雪など日常の出入りの可否",
          "上下水道・浄化槽・ガス・インターネット回線の有無と費用",
          "登記と所有者の状況、相続関係で取引が止まる要素がないか",
          "災害リスクを住所単位で確認したか(ハザードマップ、避難場所までの経路)",
          "買い物・医療・学校・公共交通までの実際の距離と所要時間",
          "補助制度は公式要綱で対象・期限・居住条件を確認したか",
        ]}
      />
      <p style={p}>
        災害の確認は
        <Link prefetch={false} href="/guides/disaster-risk-check" style={link}>
          災害リスクの確認手順
        </Link>
        を、候補が2つに絞れた段階の比較は
        <Link prefetch={false} href="/compare" style={link}>
          自治体比較ツール
        </Link>
        を使ってください。空き家率が高いことは、その街の評価ではなく、
        住宅ストックの使い方に余地があるという事実として読むのが適切です。
      </p>

      <h2 style={h2}>空き家率から決めてよい範囲</h2>

      <h2 style={h2}>反例: 空き家率が高い街でも、住める物件が安く手に入るとは限らない</h2>
      <p style={p}>
        空き家率には別荘・賃貸用・売却用・その他の内訳があり、率の高さがそのまま
        住める物件の多さを意味しません。別荘地では空き家率が高くても物件価格は高く、
        過疎地では安くても改修費用や車の維持費を含めた総額が膨らむ場合があります。
        候補地では、空き家等対策計画で空き家の内訳と活用方針を確認し、空き家バンクの登録状況と
        物件単位の状態（耐震・給排水・接道）を現地で確かめてください。地価の取引平均は
        取引件数が少ない自治体ではぶれやすいため、件数とあわせて読むことが前提です。
      </p>

      <EditorialLog
        title="空き家率が高く、地価の水準が低い候補を残す"
        premise="前提: 人口3万人以上で空き家率の値があり、空き家率15%以上、地価の取引事例20件以上で1㎡あたり5万円以下の自治体を、編集部がこのページの実データ計算で絞りました。"
        steps={[
          `全国${fmtInt(all.length)}市区町村から開始`,
          `人口3万人以上・空き家率ありで${fmtInt(step1.length)}自治体`,
          `空き家率15%以上で${fmtInt(step2.length)}自治体`,
          `地価5万円/㎡以下(事例20件以上)で${fmtInt(step3.length)}自治体`,
        ]}
        finalCandidates={`${examples.map((c) => c.name).join('、')}`}
        checks={["空き家の内訳(別荘・賃貸用・その他)", "空き家バンクの登録状況", "物件の耐震・給排水・接道"]}
      />

      <DecisionTable
        ok={[
          "空き家率と地価で、物件探しの入口にする自治体を絞ること",
          "別荘地のように空き家の内訳が偏る街を見分けて、確認の優先順位を変えること",
          "取引件数を見て、地価の平均が信頼できる水準か判断すること",
        ]}
        ng={[
          "空き家率の高さから、住める物件が多い・安いと決めること",
          "空き家率に値がない小さな町村を、空き家がない街とみなすこと",
          "地価の安さだけで、改修費用や車の維持費を含めた総額が安いと決めること",
        ]}
      />
      <SourceNote>
        人口は総務省統計局「令和7年国勢調査」(確定値)、空き家数・空き家率は
        総務省統計局「令和5年住宅・土地統計調査」(2023年、市・区と
        人口1万5千人以上の町村が対象)、土地価格は国土交通省
        「不動産情報ライブラリ」の取引価格情報(直近1年分の取引平均)です。
        空き家バンクの登録状況や物件価格は統計に含まれないため、
        自治体と物件情報で確認してください。
      </SourceNote>

      <CorrectionBox guideTitle="空き家・地価で安く住める街を見極める手順" />
      <GuideNav current="/guides/vacant-houses-land-prices" />
    </main>
  );
}
