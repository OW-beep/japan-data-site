import type { Metadata } from "next";
import Link from "next/link";
import { getMunicipalities2025 } from "@/lib/city2025";
import { getElderlySupportScores } from "@/lib/compositeScores";
import {
  wrap, h1, h2, h3, p, ul, ol, link, card, noteBox,
  tableWrap, table, th, td, GuideNav, Checklist, DecisionTable, SourceNote, EditorialLog, PrimarySourceQuote, CorrectionBox, fmtInt, fmt1,
} from "../shared";

export const metadata: Metadata = {
  alternates: { canonical: "/guides/elderly-healthcare" },
  title: "老後の医療体制で比べる手順｜医師数・病院・介護施設の読み方",
  description:
    "老後の住まいや親の住む街を医療体制で比べる手順。勤務地ベースの医師数の誤解、病院と診療所の違い、老人ホーム数と定員の違いを解体し、高齢者支援体制スコアの実データ例と最終確認チェックリストを示します。",
};

export default function Page() {
  const all = getMunicipalities2025();
  const noHospital = all.filter((c) => c.hospitalCount === 0);
  const noHospitalLarge = noHospital.filter((c) => c.population >= 30000);
  const doctorsPer100k = all
    .filter((c) => c.doctorsCount != null && c.population > 0)
    .map((c) => ((c.doctorsCount ?? 0) / c.population) * 100000)
    .sort((a, b) => a - b);
  const medianDoctors = doctorsPer100k[Math.floor(doctorsPer100k.length / 2)];
  const top = getElderlySupportScores().slice(0, 10);
  // 絞り込み例(実データで計算): 人口規模→病院の有無→診療所の密度→高齢化率
  const clinicPer10k = (c: (typeof all)[number]) =>
    c.population > 0 ? ((c.clinicCount ?? 0) / c.population) * 10000 : 0;
  const filterStep1 = all.filter((c) => c.population >= 30000);
  const filterStep2 = filterStep1.filter((c) => (c.hospitalCount ?? 0) >= 1);
  const filterStep3 = filterStep2.filter((c) => clinicPer10k(c) >= 8);
  const filterStep4 = filterStep3.filter((c) => (c.agingRate ?? 0) >= 35);

  return (
    <main style={wrap}>
      <h1 style={h1}>老後の医療体制で比べる手順</h1>
      <p style={p}>
        自分の老後の住まいを選ぶときも、離れて暮らす親の街の体制を
        確かめるときも、「医師が多い街なら安心」と考えがちです。
        しかし医師数の統計は勤務地ベースで、大学病院のある街に集中します。
        隣町の大病院を通院圏にしている街では、自自治体の医師数が少なくても
        医療へのアクセスは悪くありません。このガイドでは、誤解しやすい
        ポイントを1つずつ解体しながら、比べる手順を組み立てます。
      </p>

      <h2 style={h2}>誤解1:「人口あたり医師数が多い街=医療が充実」</h2>
      <p style={p}>
        <Link prefetch={false} href="/ranking/doctors" style={link}>
          医師数ランキング
        </Link>
        の医師数は「勤務地」ベースの集計です。大学病院や大規模病院のある
        自治体に医師が集中し、周辺の自治体は低く出ます。全国の中央値は
        人口10万人あたり約{fmtInt(medianDoctors)}人ですが、この値との差だけで
        安心・不安を判断しないでください。見るべきは
        「日常のかかりつけ(診療所)が身近にあるか」と
        「入院・救急が必要なときに、どの病院まで何分かかるか」の2つです。
        後者は自治体の境界を越えた生活圏の問題で、統計の自治体単位では
        見えません。候補の街については、実際に使う病院までの所要時間を
        地図で測るのが確実です。
      </p>

      <h2 style={h2}>誤解2:「病院がない街=医療がない」</h2>
      <p style={p}>
        病院は20床以上の入院施設、診療所は20床未満の施設です。
        全国{fmtInt(all.length)}市区町村のうち病院が0の自治体は
        {fmtInt(noHospital.length)}あり、人口3万人以上でも
        {fmtInt(noHospitalLarge.length)}自治体あります。
        大都市の近郊で、入院は隣の市の病院、日常は地元の診療所という
        分担ができている街も少なくありません。
        <Link prefetch={false} href="/ranking/hospital" style={link}>
          病院数ランキング
        </Link>
        は「入院施設が地元にあるか」を見る道具で、医療全体の評価ではありません。
        診療所の数と、隣接自治体の病院までの距離をあわせて見てください。
      </p>

      <h2 style={h2}>誤解3:「老人ホームが多い街=介護施設に入りやすい」</h2>
      <p style={p}>
        <Link prefetch={false} href="/ranking/elderly-home" style={link}>
          高齢者施設数ランキング
        </Link>
        の値は、介護老人福祉施設・養護老人ホーム・有料老人ホームを合わせた
        <strong>施設数</strong>です。受け入れ人数(定員)ではありません。
        大きな施設が1つある街と、小さな施設が複数ある街は同列に比べられず、
        入居待ちの状況も含まれません。施設の密度は「受け皿が薄くないか」の
        目安にとどめ、実際の定員・入居待ち・費用は、自治体の介護保険担当と
        地域包括支援センターの公表情報で確認してください。
      </p>

      <h2 style={h2}>比べ方は日常・入院・介護の3層で</h2>
      <h3 style={h3}>層1: 日常医療(かかりつけ)</h3>
      <p style={p}>
        診療所の数と、自宅候補地から徒歩・車で通える範囲に内科・歯科・薬局が
        あるかを確認します。統計では診療所数と
        歯科医師数
        ・
        薬剤師数
        が目安になりますが、最終的には住所単位の距離が決め手です。
      </p>
      <h3 style={h3}>層2: 入院・救急</h3>
      <p style={p}>
        病院の有無だけでなく、救急対応の病院までの所要時間、夜間・休日の
        体制を確認します。自治体内に病院がなくても、隣接市に救急病院が
        あれば実質のアクセスは保たれます。逆に病院があっても、必要な診療科が
        なければ遠方へ通うことになります。
      </p>
      <h3 style={h3}>層3: 介護・見守り</h3>
      <p style={p}>
        老人ホームの密度に加えて、単独世帯の割合(
        平均世帯人員ランキング
        など)から独居の多さの目安を見ます。ただし単独世帯には若い単身者も
        含まれるため、独居高齢者の多さそのものではありません。
        見守りサービスや配食、地域包括支援センターの体制は自治体ごとに
        大きく違うため、公式情報での確認が欠かせません。
      </p>

      <h2 style={h2}>支援体制スコアの上位をどう読むか</h2>
      <p style={p}>
        当サイトの
        <Link prefetch={false} href="/ranking/elderly-support-composite" style={link}>
          高齢者支援体制スコア
        </Link>
        は、高齢化率上位300自治体の中で、人口10万人あたり医師数・
        高齢者1,000人あたり老人ホーム数・単独世帯割合(低いほどプラス)を
        合成した独自指標です。上位10自治体は次のとおりです。
      </p>
      <div style={tableWrap}>
        <table style={table}>
          <thead>
            <tr>
              <th style={th}>自治体</th>
              <th style={th}>高齢化率</th>
              <th style={th}>医師数/人口10万人</th>
              <th style={th}>老人ホーム/高齢者1,000人</th>
              <th style={th}>単独世帯割合</th>
            </tr>
          </thead>
          <tbody>
            {top.map((c) => (
              <tr key={c.code}>
                <td style={td}>
                  <Link prefetch={false} href={`/city/${c.code}`} style={link}>
                    {c.name}
                  </Link>
                </td>
                <td style={td}>{fmt1(c.agingRate)}%</td>
                <td style={td}>{fmtInt(c.doctorsPer10k)}人</td>
                <td style={td}>{c.homesPer1kElderly.toFixed(2)}施設</td>
                <td style={td}>{fmt1(c.singleRatio)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p style={p}>
        高齢化率が4割前後の自治体が並びます。医師密度が高いのは、
        地域の中核病院が置かれている街が多いためです。
        このスコアは「高齢化が進んだ街の中で、医療・介護の受け皿が
        相対的に厚いのはどこか」を見る道具で、全国の住みやすさの順位では
        ありません。重みを変えると上位10の入れ替わりも起きます
        (
        <Link prefetch={false} href="/methodology" style={link}>
          感度分析
        </Link>
        )。構成指標を1つずつ見る使い方をしてください。
      </p>
      <div style={noteBox}>
        <strong>平均寿命の扱い:</strong>
        <Link prefetch={false} href="/ranking/life-expectancy" style={link}>
          平均寿命ランキング
        </Link>
        (令和2年市区町村別生命表)は、医療だけでなく生活習慣・所得・
        年齢構成など多くの要因が混ざった結果です。
        「平均寿命が長い街に住めば長生きできる」という読み方はできません。
        街の健康状態の背景情報として見るのが適切です。
      </div>

      <PrimarySourceQuote
        source="美波町「第10次高齢者保健福祉計画・第9期介護保険事業計画」(令和6年2月)"
        quote="2040年を見据えて、地域包括ケアシステムを構成する「医療」「介護」「予防」「生活支援」「住まい」の整備・充実"
        href="https://www.town.minami.lg.jp/fs/5/5/5/6/8/5/_/%E7%BE%8E%E6%B3%A2%E7%94%BA%E4%BB%8B%E8%AD%B7%E8%A8%88%E7%94%BB_%E7%AC%AC9%E6%9C%9F%E6%A1%88.pdf"
        reading="介護保険事業計画は3年を1期として、サービスの量の見込みと確保策を定める計画です。老人ホームの施設数だけを見るのではなく、候補自治体の計画で、医療・介護・予防・生活支援・住まいをどう整備する見込みか、必要利用定員がどう置かれているかを確認すると、統計の密度の先にある受け皿の計画が見えます。"
      />
      <h2 style={h2}>候補を比べる実務の流れ</h2>
      <ul style={ul}>
        <li>
          まず
          <Link prefetch={false} href="/ranking/aging" style={link}>
            高齢化率ランキング
          </Link>
          と自治体ページで、候補の高齢化率と将来推計(高齢者人口の見通し)を
          確認します。高齢者が増える見通しの街では、介護需要も増えます。
        </li>
        <li>
          次に医師数・病院数・老人ホーム数の3指標を
          <Link prefetch={false} href="/compare" style={link}>
            自治体比較ツール
          </Link>
          で並べ、層1〜3のどこが厚く、どこが薄いかを分けます。
        </li>
        <li>
          薄い層については、隣接自治体で補えるか(通院圏・入院先)を
          地図と所要時間で確かめます。統計の自治体単位の弱さが、
          生活圏では問題にならない場合があります。
        </li>
        <li>
          最後に下のチェックリストを自治体の公式情報で確認します。
          介護保険料は自治体ごとに異なり、老後の固定費に直結します。
        </li>
      </ul>
      <Checklist
        items={[
          "かかりつけ候補の診療所・歯科・薬局までの距離と、通院手段(車が運転できなくなった場合を含む)",
          "救急対応病院までの所要時間と、夜間・休日の受け入れ体制",
          "介護保険料(65歳以上の基準額)と、要介護認定の申請窓口",
          "地域包括支援センターの場所と、見守り・配食などの生活支援サービス",
          "老人ホーム・介護施設の定員、入居待ちの状況、費用の目安",
          "訪問診療・訪問看護に対応する事業所が地域にあるか",
          "公共交通と買い物の手段(免許返納後の生活が成り立つか)",
          "将来推計で高齢者人口がどう変わるか、医療・介護施設の統廃合計画はないか",
        ]}
      />
      <p style={p}>
        高齢化率が高い街は、介護や見守りの仕組みが先に整っている場合も
        あります。数値の低さ・高さだけで評価せず、自分の生活圏で
        医療と介護がどうつながるかを確認することが、この手順の要点です。
      </p>

      <h2 style={h2}>条件を重ねると候補はどう減るか</h2>
      <div style={card}>
        <strong>絞り込み例(このページの実データ計算)</strong>
        <ol style={{ ...ol, marginBottom: 0 }}>
          <li>全国{fmtInt(all.length)}市区町村</li>
          <li>人口3万人以上に絞ると{fmtInt(filterStep1.length)}自治体</li>
          <li>病院が1つ以上ある自治体に絞ると{fmtInt(filterStep2.length)}自治体</li>
          <li>
            人口1万人あたり診療所数が8施設以上に絞ると{fmtInt(filterStep3.length)}自治体
          </li>
          <li>
            うち高齢化率35%以上は{fmtInt(filterStep4.length)}自治体
          </li>
        </ol>
        <p style={{ ...p, marginBottom: 0 }}>
          高齢化が進んだ街の中にも、日常医療の受け皿が薄くない自治体は
          これだけあります。高齢化率の高さだけで候補を外さず、
          層1〜3の厚みで見るのがこの手順の要点です。条件の数値は
          目的で変えて
          <Link prefetch={false} href="/data" style={link}>
            CSVデータ
          </Link>
          で絞り直してください。
        </p>
      </div>
      <p style={p}>
        年齢を問わない日常の通院全般は
        <Link prefetch={false} href="/guides/medical-access" style={link}>
          医療アクセスで比べる手順
        </Link>
        、免許返納後の移動手段は
        <Link prefetch={false} href="/guides/transport-car-dependence" style={link}>
          交通・車依存度で比べる手順
        </Link>
        、住まいを移す場合の費用は
        <Link prefetch={false} href="/guides/relocation-costs" style={link}>
          移住費用で比べる手順
        </Link>
        で別に確認します。
      </p>

      <h2 style={h2}>老後の体制について言えること、言えないこと</h2>

      <h2 style={h2}>反例: 老人ホームが多い街でも、入居待ちが短いとは限らない</h2>
      <p style={p}>
        老人ホームの施設数は受け皿の当たり付けにはなっても、定員と入居待ちの長さは別問題です。
        高齢化率が高い街では施設数が多くても需要が上回り、入居まで時間がかかる場合があります。
        候補地では、介護保険事業計画・高齢者保健福祉計画で施設整備の量の見込みを確認し、
        地域包括支援センターの公表情報で相談体制と在宅サービスの厚みを確かめてください。
        医師密度についても、必要な診療科と救急体制がそろっているかは密度では分からないため、
        通院先候補の診療科・夜間休日対応まで含めた最終確認が必要です。
      </p>

      <EditorialLog
        title="病院があり診療所の密度が高い、高齢化の進んだ候補を残す"
        premise="前提: 人口3万人以上、病院が1つ以上、人口1万人あたり診療所数が8施設以上、高齢化率35%以上の自治体を、運営者がこのページの実データ計算で絞りました。"
        steps={[
          `全国${fmtInt(all.length)}市区町村から開始`,
          `人口3万人以上で${fmtInt(filterStep1.length)}自治体`,
          `病院が1つ以上で${fmtInt(filterStep2.length)}自治体`,
          `診療所の密度8以上で${fmtInt(filterStep3.length)}自治体`,
          `うち高齢化率35%以上は${fmtInt(filterStep4.length)}自治体`,
        ]}
        finalCandidates={`${filterStep4.slice(0, 10).map((c) => c.name).join('、')}`}
        checks={["必要な診療科と夜間休日対応", "介護施設の定員と入居待ち", "地域包括支援センターの相談体制"]}
      />

      <DecisionTable
        ok={[
          "診療所・病院・老人ホームの密度で、層ごとの受け皿の厚みを比べること",
          "高齢化率と将来推計で、介護需要の見通しを掴むこと",
          "条件を重ねたときに残る自治体数で、候補の規模を調整すること",
        ]}
        ng={[
          "医師密度の高さから、必要な診療科や救急体制がそろっていると決めること",
          "老人ホーム数の多さから、入居しやすいと決めること(定員と入居待ちで決まります)",
          "平均寿命の長さから、その街に住めば長生きできると読むこと",
        ]}
      />
      <SourceNote>
        人口・高齢者人口は総務省統計局「令和7年国勢調査」(確定値)、
        病院・診療所数は厚生労働省「医療施設調査」(2023年)、
        医師・歯科医師・薬剤師数はe-Stat「社会・人口統計体系」市区町村データ
        (2022年)、老人ホーム数は同「J 福祉・市区町村データ」(2023年度)、
        平均寿命は厚生労働省「令和2年市区町村別生命表」です。
        介護保険料・施設の定員・入居待ちは統計に含まれないため、
        自治体と地域包括支援センターの公表情報で確認してください。
      </SourceNote>

      <CorrectionBox guideTitle="老後の医療体制で比べる手順" />
      <GuideNav current="/guides/elderly-healthcare" />
    </main>
  );
}
