import type { Metadata } from "next";
import Link from "next/link";
import { getMunicipalities2025 } from "@/lib/city2025";
import { getRealEstatePriceRanking } from "@/lib/realEstatePrice";
import { getFuture, popIndex2050 } from "@/lib/futurePopulation";
import AffiliateSlot from "@/components/AffiliateSlot";
import {
  wrap, h1, h2, h3, p, ul, ol, link, card, noteBox,
  tableWrap, table, th, td, GuideNav, Checklist, DecisionTable, SourceNote, EditorialLog, PrimarySourceQuote, CorrectionBox,
  fmtInt, fmt1,
} from "../shared";

export const metadata: Metadata = {
  alternates: { canonical: "/guides/relocation-costs" },
  title: "移住費用で比べる手順｜引っ越し・住居費・自治体支援金の見積もり方",
  description:
    "移住費用を初期費用・毎月の住居費と固定費・自治体支援制度に分けて見積もる手順。地価の実データで住居費の水準を比べる絞り込み例、支援金の条件確認、費用の数字をどこまで信じてよいかを示します。",
};

export default function Page() {
  const all = getMunicipalities2025();
  const codes = new Set(all.map((c) => c.code));
  const price = new Map(
    getRealEstatePriceRanking()
      .filter((r) => codes.has(r.code))
      .map((r) => [r.code, r])
  );

  // 絞り込み例(実データで計算): 人口規模→地価水準→将来人口の見通し
  const step1 = all.filter((c) => c.population >= 30000 && c.population <= 300000);
  const step2 = step1.filter((c) => {
    const r = price.get(c.code);
    return (
      r?.landPricePerSqm != null && r.landSampleSize >= 20 && r.landPricePerSqm <= 50000
    );
  });
  const step3 = step2.filter((c) => {
    const f = getFuture(c.code);
    return f != null && popIndex2050(f) >= 70;
  });
  const examples = [...step3]
    .sort(
      (a, b) =>
        (price.get(a.code)?.landPricePerSqm ?? 0) -
        (price.get(b.code)?.landPricePerSqm ?? 0)
    )
    .slice(0, 10);

  return (
    <main style={wrap}>
      <h1 style={h1}>移住費用で比べる手順</h1>
      <p style={p}>
        移住先を費用で比べるとき、引っ越し代だけを見ると判断を誤ります。
        引っ越しは一度きりの支出ですが、家賃や住宅ローン、車の維持費、
        保険料は毎月続きます。逆に、自治体の移住支援金は目立ちますが、
        条件を満たさなければ受け取れません。このガイドでは費用を
        「初期費用」「毎月の費用」「支援制度」の3つに分け、
        住居費の水準を地価の実データで比べる手順を示します。
      </p>

      <h2 style={h2}>見積もりは3つの財布に分ける</h2>
      <h3 style={h3}>初期費用(引っ越しと入居)</h3>
      <p style={p}>
        引っ越し料金は、距離・荷物の量・時期(繁忙期かどうか)で大きく変わります。
        同じ条件で複数社の見積もりを比べるのが、幅を知る確実な方法です。
        賃貸なら敷金・礼金・仲介手数料・火災保険料、購入なら諸費用と
        ローン手数料が加わります。当サイトには引っ越し料金や家賃の統計が
        ないため、ここは見積もりと物件情報でしか分かりません。
      </p>
      <AffiliateSlot topic="moving" />
      <h3 style={h3}>毎月の費用(住居費と自治体で違う固定費)</h3>
      <p style={p}>
        家賃・ローン返済に加えて、自治体ごとに水準が違う固定費があります。
        国民健康保険料と介護保険料は自治体ごとに決まり、水道料金も
        自治体で差があります。車が必要な街では、車両・保険・燃料の費用が
        家賃の安さを相殺することもあります(
        <Link prefetch={false} href="/guides/transport-car-dependence" style={link}>
          交通・車依存度で比べる手順
        </Link>
        )。住居費の安さだけで比べず、毎月の合計で比べるのが要点です。
      </p>
      <h3 style={h3}>支援制度(自治体の移住支援・住宅補助)</h3>
      <p style={p}>
        移住支援金や住宅取得・改修の補助は、自治体ごとに有無も条件も違います。
        見るべきは金額の大きさではなく、対象者の条件(転入元、年齢、世帯構成、
        就業先など)、申請の期限(転入前か転入後何か月以内か)、
        一定期間の居住が求められるか、予算の上限に達したら終了するかです。
        条件は年度で変わるため、自治体の公式要綱と窓口で最新版を確認してください。
        支援金は「もらえる前提」で資金計画に入れず、条件を満たすと確認できてから
        計上するのが安全です。
      </p>

      <h2 style={h2}>地価で住居費の水準に当たりを付ける</h2>
      <p style={p}>
        家賃の統計は当サイトにありませんが、土地の取引価格は住居費水準の
        入口になります。
        <Link prefetch={false} href="/ranking/real-estate-price" style={link}>
          不動産取引価格ランキング
        </Link>
        は、国土交通省「不動産情報ライブラリ」の直近1年分の取引を
        市区町村別に平均したものです。注意点が3つあります。
        第一に、取引された土地の平均なので、駅前の一等地と郊外の土地が
        混ざります。第二に、取引件数が少ない自治体では平均が大きく振れるため、
        件数もあわせて見てください。第三に、地価が安いことと家賃が安いことは
        比例しません。賃貸の供給が少ない街では、安い物件自体が少ない場合が
        あります。
      </p>
      <div style={card}>
        <strong>絞り込み例(このページの実データ計算)</strong>
        <ol style={{ ...ol, marginBottom: 0 }}>
          <li>全国{fmtInt(all.length)}市区町村</li>
          <li>人口3万〜30万人に絞ると{fmtInt(step1.length)}自治体</li>
          <li>
            土地取引価格が1m²あたり5万円以下で、取引件数20件以上
            (平均の振れを抑える条件)に絞ると{fmtInt(step2.length)}自治体
          </li>
          <li>
            将来推計人口で2050年が2020年の70%以上
            (人口の見通しが極端に細らない条件)に絞ると{fmtInt(step3.length)}自治体
          </li>
        </ol>
        <p style={{ ...p, marginBottom: 0 }}>
          条件を重ねても{fmtInt(step3.length)}自治体残ります。費用の安さは
          候補を減らす条件にはなっても、それだけで決める条件にはなりません。
          通勤・実家との距離・仕事の条件で先に母集団を絞るのが順序です。
        </p>
      </div>

      <h2 style={h2}>安い地価の候補が残る条件</h2>
      <p style={p}>
        上の条件を満たす{fmtInt(step3.length)}自治体のうち、土地取引価格が
        安い順の10自治体です。マンション価格は取引のある自治体だけに表示します。
      </p>
      <div style={tableWrap}>
        <table style={table}>
          <thead>
            <tr>
              <th style={th}>自治体</th>
              <th style={th}>人口(2025年)</th>
              <th style={th}>土地価格(円/m²)</th>
              <th style={th}>土地取引件数</th>
              <th style={th}>マンション価格(円/m²)</th>
              <th style={th}>2050年人口指数(2020年=100)</th>
            </tr>
          </thead>
          <tbody>
            {examples.map((c) => {
              const r = price.get(c.code);
              const f = getFuture(c.code);
              return (
                <tr key={c.code}>
                  <td style={td}>
                    <Link prefetch={false} href={`/city/${c.code}`} style={link}>
                      {c.name}
                    </Link>
                  </td>
                  <td style={td}>{fmtInt(c.population)}人</td>
                  <td style={td}>{fmtInt(r?.landPricePerSqm ?? 0)}円</td>
                  <td style={td}>{fmtInt(r?.landSampleSize ?? 0)}件</td>
                  <td style={td}>
                    {r?.condoPricePerSqm != null
                      ? `${fmtInt(r.condoPricePerSqm)}円`
                      : "価格なし"}
                  </td>
                  <td style={td}>{f ? fmt1(popIndex2050(f)) : "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p style={p}>
        土地価格が1m²あたり1万円前後の自治体でも、人口3万〜10万人規模の
        市町が並びます。ただしこれは「土地が安い」ことの確認であって、
        「安く住める」ことの確認ではありません。賃貸物件の有無、
        購入物件の状態、車の要否、保険料・水道料金まで含めた毎月の合計を、
        候補ごとに積み上げてください。空き家を活用する場合は
        <Link prefetch={false} href="/guides/vacant-houses-land-prices" style={link}>
          空き家・地価で安く住める街を見極める手順
        </Link>
        もあわせて読んでください。
      </p>
      <div style={noteBox}>
        <strong>支援金の読み方:</strong>
        支援制度の金額が大きい自治体ほど得だとは限りません。
        居住期間の条件や就業先の指定がある場合、自分の働き方と合わなければ
        受け取れませんし、途中で転出すると返還が求められる制度もあります。
        金額の比較は、条件を満たせる候補同士でのみ意味を持ちます。
      </div>

      <EditorialLog
        title="費用の月額を積み上げる前に、地価の安い候補を残す"
        premise="前提: 人口3万〜30万人の中規模の街で、地価の取引事例が20件以上あり1㎡あたり5万円以下、2050年の将来推計人口が現在の70%以上に保たれる自治体を、編集部がこのページの実データ計算で絞りました。"
        steps={[
          `全国${fmtInt(all.length)}市区町村から開始`,
          `人口3万〜30万人で${fmtInt(step1.length)}自治体`,
          `地価5万円/㎡以下(事例20件以上)で${fmtInt(step2.length)}自治体`,
          `2050年人口指数70以上で${fmtInt(step3.length)}自治体`,
        ]}
        finalCandidates={`${examples.map((c) => c.name).join('、')}`}
        checks={["実際の家賃・物件価格", "車の要否と維持費", "移住支援金の対象条件と申請期限"]}
      />
      <h2 style={h2}>候補ごとに月額を積み上げて比べる</h2>
      <ul style={ul}>
        <li>
          住居費: 実際の物件の家賃、または購入価格とローン条件から月額を出す。
          地価は入口で、物件価格そのものではありません。
        </li>
        <li>
          自治体で違う固定費: 国民健康保険料・介護保険料・水道料金を
          自治体の公式ページで確認する。世帯構成と所得で変わるため、
          自分の条件で試算する。
        </li>
        <li>
          移動費: 車が必要なら維持費まで、不要なら定期代まで含める。
          通勤時間の長さも費用の一部として数える。
        </li>
        <li>
          子育て・医療の自己負担: 医療費助成や保育料は自治体で差があります(
          <Link prefetch={false} href="/guides/education-childcare-systems" style={link}>
            教育・子育て制度で比べる手順
          </Link>
          )。
        </li>
        <li>
          支援制度: 条件を満たすと確認できたものだけを、初期費用から差し引く。
        </li>
      </ul>
      <p style={p}>
        候補が2つに絞れたら
        <Link prefetch={false} href="/compare" style={link}>
          自治体比較ツール
        </Link>
        で人口・財政・医療を並べ、
        <Link prefetch={false} href="/guides/stable-finance-towns" style={link}>
          財政が安定した街を探す手順
        </Link>
        で支援制度が続く土台があるかも確認してください。
        単年度事業の補助は、翌年度に終わる可能性があります。
      </p>

      <h2 style={h2}>契約前に金額で確かめること</h2>
      <Checklist
        items={[
          "引っ越しは同じ条件で複数社の見積もりを取り、時期による幅を確認したか",
          "賃貸の初期費用(敷金・礼金・仲介手数料・保険)または購入の諸費用を積み上げたか",
          "毎月の合計(住居費+保険料+水道料金+移動費)で候補を比べたか",
          "車が必要な街では、車の維持費まで含めて家賃の安さと相殺していないか",
          "移住支援・住宅補助は公式要綱で対象条件・申請期限・居住期間・返還条件を確認したか",
          "支援金は条件を満たすと確認できるまで資金計画に入れていないか",
          "実際に住める物件(賃貸の空き、購入物件の状態)が候補地にあるか",
          "仕事・通勤・実家との距離など、費用以外の譲れない条件を満たしているか",
        ]}
      />

      <h2 style={h2}>費用の数字をどこまで信じてよいか</h2>

      <h2 style={h2}>反例: 支援金が大きい街ほど、総額が安いとは限らない</h2>
      <p style={p}>
        移住支援金は初期費用を下げる一方で、居住期間の条件や返還規定を伴う制度が少なくありません。
        金額の大きさだけで候補の順位を付けると、住み続けられる見込みが低い候補を上位に置くことになります。
        費用比較では、支援金を初期費用から単純に差し引くのではなく、
        「条件の期間を住み続けられるか」という居住計画の確度とセットで計上してください。
        あわせて、転入前の認定が必要かどうか、申請期間がいつまでかは自治体ごとに違うため、
        引っ越しの日程を決める前に候補地の要綱そのものを確認することが、金額の確認より先です。
        毎月の固定費（住居費・車の維持費・通勤費）は支援金のような一回限りの金額より総額への影響が大きいので、
        3つの財布のうち毎月の財布を先に固め、支援金は最後の調整として扱う順序が安全です。
      </p>

      <PrimarySourceQuote
        source="秋田県「移住支援金制度について」"
        quote="移住支援金の申請日から3年未満に移住支援金を受給した市町村から転出した場合"
        href="https://www.pref.akita.lg.jp/pages/archive/56289"
        reading="これは同ページの返還規定で「全額の返還」に当たる場合の一つです。申請日から3年以上5年以内の転出では半額返還、移住先要件として申請日から5年以上継続して居住する意思も求められます。支援金は「もらって終わり」ではなく最長5年の居住拘束と返還リスクを伴うため、費用比較では金額だけでなく居住計画の確度とセットで計上すべきだという判断材料になります。転入前認定の要否や申請期間が市町村ごとに異なる点も同ページで案内されています。"
      />

      <DecisionTable
        ok={[
          "地価の水準と取引件数から、住居費の当たりを付けて候補を絞ること",
          "条件を重ねたときに候補が何自治体残るかで、条件の厳しさを調整すること",
          "将来推計人口で、人口の見通しが極端に細る候補を早めに外すこと",
        ]}
        ng={[
          "地価が安いことから、家賃や物件価格が安いと決めること",
          "支援金の金額の大きさだけで移住先を決めること(条件を満たせなければ受け取れません)",
          "引っ越し代の安さで、毎月の費用の高い候補を選ぶこと",
        ]}
      />
      <SourceNote>
        人口は総務省統計局「令和7年国勢調査」(確定値)、土地・マンション価格は
        国土交通省「不動産情報ライブラリ」の取引価格情報(直近1年分の取引平均、
        取引件数を併記)、将来推計人口は国立社会保障・人口問題研究所
        「日本の地域別将来推計人口(令和5(2023)年推計)」(2020年基準、
        出生中位・死亡中位の仮定)です。引っ越し料金・家賃・支援制度の金額は
        当サイトの統計に含まれないため、見積もりと自治体の公式要綱で確認してください。
      </SourceNote>

      <CorrectionBox guideTitle="移住費用で比べる手順" />
      <GuideNav current="/guides/relocation-costs" />
    </main>
  );
}
