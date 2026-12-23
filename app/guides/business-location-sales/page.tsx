import type { Metadata } from "next";
import Link from "next/link";
import { getMunicipalities2025 } from "@/lib/city2025";
import { getCorporateGrowthRanking } from "@/lib/corporateRegistration";
import { getFuture, popIndex2050 } from "@/lib/futurePopulation";
import { getTax } from "@/lib/taxableIncome";
import {
  wrap, h1, h2, h3, p, ul, ol, link, card, noteBox,
  tableWrap, table, th, td, GuideNav, Checklist, DecisionTable, SourceNote, EditorialLog, PrimarySourceQuote, CorrectionBox,
  fmtInt, fmt1,
} from "../shared";

export const metadata: Metadata = {
  alternates: { canonical: "/guides/business-location-sales" },
  title: "出店・自治体営業の候補を絞る手順｜商圏・財政・人口動態",
  description:
    "出店先や自治体向け営業の対象を、昼間人口・法人純増・将来推計人口・財政のふるいで絞る手順。実データの絞り込み例と、商圏が自治体境界と一致しないことへの対処、最終確認を示します。",
};

export default function Page() {
  const all = getMunicipalities2025();
  const codes = new Set(all.map((c) => c.code));
  const corporate = new Map(
    getCorporateGrowthRanking()
      .filter((r) => codes.has(r.code))
      .map((r) => [r.code, r])
  );
  const daytimeRatio = (c: (typeof all)[number]) =>
    c.daytimePopulation != null && c.nighttimePopulation
      ? (c.daytimePopulation / c.nighttimePopulation) * 100
      : null;
  const isTokyoWard = (c: (typeof all)[number]) =>
    c.name.startsWith("東京都 ") && c.name.endsWith("区");

  // 絞り込み例(実データで計算): 地方都市の営業先を想定し、東京特別区は母集団から外す
  const step1 = all.filter(
    (c) => c.population >= 50000 && c.population <= 300000 && !isTokyoWard(c)
  );
  const step2 = step1.filter((c) => (daytimeRatio(c) ?? 0) >= 98);
  const step3 = step2.filter((c) => (corporate.get(c.code)?.netGrowth ?? 0) > 0);
  const step4 = step3.filter((c) => {
    const f = getFuture(c.code);
    return f != null && popIndex2050(f) >= 80;
  });
  const examples = [...step4]
    .sort((a, b) => (daytimeRatio(b) ?? 0) - (daytimeRatio(a) ?? 0))
    .slice(0, 10);

  return (
    <main style={wrap}>
      <h1 style={h1}>出店・自治体営業の候補を絞る手順</h1>
      <p style={p}>
        出店先や自治体向け営業の対象を探すとき、人口の多い自治体を
        上から並べるだけでは、商圏の実態とずれます。昼間に人が集まる街と
        夜だけ人がいる街では、同じ人口でも売れるものが違います。
        自治体営業では、人口規模に加えて財政の土台と将来の人口見通しが
        契約の続きやすさを左右します。このガイドでは、統計で候補を
        数十まで絞り、現地と公式資料で確かめる手順を示します。
      </p>

      <h2 style={h2}>売る相手で見る条件が変わる</h2>
      <ul style={ul}>
        <li>
          店舗・対面サービス: 昼間人口と商圏内の競合密度が中心。
          夜間人口(常住人口)だけでは、昼の来店客を見誤ります。
        </li>
        <li>
          法人向け営業: 法人の新設・純増の動きと、産業構成が中心。
          事業所の集積は自治体境界をまたぐため、周辺市町も含めて見ます。
        </li>
        <li>
          自治体向け営業: 財政の土台、将来人口、担当部署の事業計画が中心。
          人口規模は予算規模の目安にはなりますが、調達の可否は
          予算編成と入札の仕組みで決まります。
        </li>
      </ul>
      <p style={p}>
        共通する注意は、商圏が自治体の境界と一致しないことです。
        統計は自治体単位でしか取れないため、候補の自治体だけでなく
        隣接自治体の人口・昼間人口もあわせて見る前提で使ってください。
      </p>

      <h2 style={h2}>4つのふるい: 昼間人口・法人・将来・財政</h2>
      <h3 style={h3}>ふるい1: 昼間に人が集まるか(昼夜間人口比率)</h3>
      <p style={p}>
        <Link prefetch={false} href="/ranking/daytime-ratio" style={link}>
          昼夜間人口比率ランキング
        </Link>
        は、昼間人口÷夜間人口×100です。100を超えると、通勤・通学で
        人が集まる街、100を下回ると、住む人が外へ働きに出る街です。
        出店では比率と昼間人口の実数の両方を見てください。
        比率が高くても実数が小さければ、商圏としては小さいままです。
      </p>
      <h3 style={h3}>ふるい2: 法人の動き(新設・閉鎖・純増)</h3>
      <p style={p}>
        法人純増ランキング
        は、国税庁「法人番号公表サイト」の全件データから集計した
        直近12か月の新設法人数・閉鎖法人数・純増数です。
        純増がプラスでも、新設と閉鎖の両方が多い入れ替わりの激しい街と、
        両方少ない静かな街では意味が違います。法人向け営業では
        新設の実数、競合の強さでは閉鎖の実数も見てください。
        なお法人番号の登録地は本店所在地であり、実際の事業所の場所と
        ずれる場合があります。
      </p>
      <h3 style={h3}>ふるい3: 将来の人口見通し</h3>
      <p style={p}>
        自治体ページの将来推計人口で、2050年の人口が2020年の何%に
        見込まれるかを確認します。推計は出生中位・死亡中位の仮定による
        試算で確定した未来ではありませんが、商圏と自治体予算の土台が
        どう細るかを見る材料になります。短期の出店では重みを下げ、
        長期の投資・継続契約では重みを上げるのが使い方です。
      </p>
      <h3 style={h3}>ふるい4: 財政と所得の土台</h3>
      <p style={p}>
        自治体営業では
        <Link prefetch={false} href="/guides/stable-finance-towns" style={link}>
          財政が安定した街を探す手順
        </Link>
        の4指標で、事業を続けられる土台があるかを見ます。
        消費者向けの出店では、
        <Link prefetch={false} href="/ranking/taxable-income" style={link}>
          納税義務者1人あたり課税対象所得
        </Link>
        が購買力の目安になります。ただし課税対象所得は年収そのものではなく、
        株式等の所得も含むため、突出した値には注意してください。
        小売の競合密度は
        小売店数ランキング
        で当たりを付けます。
      </p>

      <h2 style={h2}>営業候補を数値で残す</h2>
      <div style={card}>
        <strong>絞り込み例(このページの実データ計算)</strong>
        <ol style={{ ...ol, marginBottom: 0 }}>
          <li>全国{fmtInt(all.length)}市区町村</li>
          <li>
            人口5万〜30万人で、東京特別区を除く(商圏の前提が大きく違うため)と
            {fmtInt(step1.length)}自治体
          </li>
          <li>昼夜間人口比率98%以上に絞ると{fmtInt(step2.length)}自治体</li>
          <li>法人の純増がプラス(直近12か月)に絞ると{fmtInt(step3.length)}自治体</li>
          <li>
            将来推計人口で2050年が2020年の80%以上に絞ると{fmtInt(step4.length)}自治体
          </li>
        </ol>
        <p style={{ ...p, marginBottom: 0 }}>
          ここまでで{fmtInt(step4.length)}自治体です。営業リストとして
          1件ずつ調べられる規模になりました。条件の数値は目的で変えてください。
          たとえば自治体営業で人口の下限を上げれば、予算規模の大きい対象に
          寄ります。
        </p>
      </div>
      <p style={p}>
        条件を満たす{fmtInt(step4.length)}自治体のうち、昼夜間人口比率が
        高い順の10自治体です。
      </p>
      <div style={tableWrap}>
        <table style={table}>
          <thead>
            <tr>
              <th style={th}>自治体</th>
              <th style={th}>人口(2025年)</th>
              <th style={th}>昼夜間人口比率</th>
              <th style={th}>法人純増(直近12か月)</th>
              <th style={th}>小売店/人口1万人</th>
              <th style={th}>財政力指数</th>
              <th style={th}>課税対象所得/納税者(万円)</th>
              <th style={th}>2050年人口指数</th>
            </tr>
          </thead>
          <tbody>
            {examples.map((c) => {
              const f = getFuture(c.code);
              const tax = getTax(c.code);
              return (
                <tr key={c.code}>
                  <td style={td}>
                    <Link prefetch={false} href={`/city/${c.code}`} style={link}>
                      {c.name}
                    </Link>
                  </td>
                  <td style={td}>{fmtInt(c.population)}人</td>
                  <td style={td}>{fmt1(daytimeRatio(c) ?? 0)}</td>
                  <td style={td}>
                    +{fmtInt(corporate.get(c.code)?.netGrowth ?? 0)}社
                  </td>
                  <td style={td}>
                    {fmtInt(((c.retailStoreCount ?? 0) / c.population) * 10000)}店
                  </td>
                  <td style={td}>
                    {c.financeIndex != null ? c.financeIndex.toFixed(2) : "—"}
                  </td>
                  <td style={td}>
                    {tax ? fmtInt(tax.incomePerTaxpayer) : "—"}
                  </td>
                  <td style={td}>{f ? fmt1(popIndex2050(f)) : "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p style={p}>
        空港・工場・大学など、昼間に人を集める核のある市が並びます。
        昼夜間人口比率が高い理由は自治体ごとに違うため、候補ごとに
        「何が人を集めているか」を確認してください。その核の動向
        (工場の操業、大学の定員など)で商圏は大きく変わります。
      </p>
      <div style={noteBox}>
        <strong>自治体営業の注意:</strong>
        財政力指数が高い自治体が、発注に積極的とは限りません。
        予算は議会の議決と入札の仕組みで決まり、担当部署の事業計画に
        載っていない案件は動きません。統計で絞った後は、自治体の
        総合計画・予算資料・入札公告で、自分の商材が入る余地があるかを
        確認するのが順序です。
      </div>

      <EditorialLog
        title="地方都市の営業候補を昼間人口から残す"
        premise="前提: 人口5万〜30万人(東京特別区を除く)、昼夜間人口比率98%以上、法人の純増がプラス、2050年人口指数80以上を、運営者がこのページの実データ計算で重ねました。"
        steps={[
          `全国${fmtInt(all.length)}市区町村から開始`,
          `人口5万〜30万人で${fmtInt(step1.length)}自治体`,
          `昼夜間人口比率98%以上で${fmtInt(step2.length)}自治体`,
          `法人純増プラスで${fmtInt(step3.length)}自治体`,
          `2050年人口指数80以上で${fmtInt(step4.length)}自治体`,
        ]}
        finalCandidates={`${examples.map((c) => c.name).join('、')}`}
        checks={["商圏が自治体境界をまたぐ範囲", "競合の出店状況", "自治体の調達・入札の公式情報"]}
      />
      <h2 style={h2}>商談前に現地と公式資料で確かめること</h2>
      <Checklist
        items={[
          "商圏を自治体境界ではなく、実際の移動範囲(駅・道路・隣接市町)で描いたか",
          "昼間人口の実数と比率の両方を見て、集まる理由(工場・大学・商業核)を確認したか",
          "法人の新設・閉鎖の実数を見て、入れ替わりの激しさを把握したか",
          "競合店舗・競合事業者の実在を現地または店舗情報で確認したか",
          "将来推計人口で、商圏と予算の土台がどう変わるか見たか",
          "自治体営業では総合計画・予算資料・入札公告で案件の入口を確認したか",
          "財政4指標で、事業・契約を続けられる土台があるか見たか",
          "現地を歩き、昼と夜、平日と休日の人の流れの違いを確認したか",
        ]}
      />
      <p style={p}>
        候補が2つに絞れたら
        <Link prefetch={false} href="/compare" style={link}>
          自治体比較ツール
        </Link>
        で人口・財政・産業を並べてください。数値が相対的に低い自治体でも、
        商圏の核や担当部署の計画次第で案件は生まれます。統計は
        営業先の評価ではなく、調べる順序を決める道具です。
      </p>

      <h2 style={h2}>統計で営業先を決めてよい範囲</h2>

      <h2 style={h2}>反例: 昼間人口が多い街でも、自社の商材と重点分野が合わないことがある</h2>
      <p style={p}>
        4つのふるいで候補を残しても、自社の商材がその自治体の産業振興上の重点分野に合うかどうかで
        営業・出店の優先順位は変わります。自治体営業では担当部署の事業計画との接続が、
        出店では集積や支援策の追い風の有無が、統計の先にある判断材料です。
        候補地の産業振興ビジョンや総合計画で重点分野と数値目標、計画期間の期限を確認し、
        自社の提案がどの施策に接続するかを商談前に言語化してください。
        あわせて、商圏は自治体境界と一致しないため、昼間人口の集まる理由（駅・大学・工場・観光）と
        競合の立地を現地で確かめることが、ふるいの当たり外れを最後に修正する手順です。
        法人純増は本店所在地ベースのため、支店・営業所の需要とは分けて読む必要があります。
      </p>

      <PrimarySourceQuote
        source="札幌市「第2次札幌市産業振興ビジョン」"
        quote="観光、食、ITなどを重点分野とし、人口一人当たり市内総生産430万円を目標に"
        href="https://www.city.sapporo.jp/s383/193027.html"
        reading="重点分野と数値目標、計画期間が公式計画に明示されている例です。産業振興ビジョンで重点分野と期限を確認することは、自治体営業では担当部署の事業計画との接続、出店では集積・支援策の追い風の有無を判断する材料になります。統計のふるいの先にある「公式資料で確かめる」段階の具体例として機能します。"
      />

      <DecisionTable
        ok={[
          "昼間人口・法人純増・将来推計で、調べる候補の順序を決めること",
          "条件を重ねたときに残る自治体数で、営業リストの規模を調整すること",
          "財政指標で、自治体営業の継続可能性の当たりを付けること",
        ]}
        ng={[
          "昼夜間人口比率の高さから、売上が立つと決めること(集まる理由と競合で変わります)",
          "法人純増のプラスから、法人向け需要が強いと決めること(本店所在地ベースです)",
          "財政力指数の高さから、自治体が発注すると決めること(予算と入札で決まります)",
        ]}
      />
      <SourceNote>
        人口は総務省統計局「令和7年国勢調査」(確定値)、昼間・夜間人口は
        「令和2年国勢調査」従業地・通学地集計(2020年)、法人新設・閉鎖・純増は
        国税庁「法人番号公表サイト」全件データの直近12か月集計、小売店数は
        経済センサス(2021年、SSDSE-市区町村経由)、財政力指数は総務省
        「地方財政状況調査」(2022年度決算、3か年平均)、課税対象所得は総務省
        「市町村税課税状況等の調」令和7年度、将来推計人口は国立社会保障・
        人口問題研究所「日本の地域別将来推計人口(令和5(2023)年推計)」です。
      </SourceNote>

      <CorrectionBox guideTitle="出店・自治体営業の候補を絞る手順" />
      <GuideNav current="/guides/business-location-sales" />
    </main>
  );
}
