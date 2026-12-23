import type { Metadata } from "next";
import Link from "next/link";
import { getMunicipalities2025 } from "@/lib/city2025";
import {
  wrap, h1, h2, h3, p, ul, ol, link, card, noteBox,
  tableWrap, table, th, td, GuideNav, Checklist, DecisionTable, SourceNote, EditorialLog, PrimarySourceQuote, CorrectionBox,
  fmtInt, fmt1,
} from "../shared";

export const metadata: Metadata = {
  alternates: { canonical: "/guides/medical-access" },
  title: "医療アクセスで比べる手順｜病院・医師・救急を通院全般で見る",
  description:
    "老後だけでなく子どもの発熱・持病の通院・歯科・救急まで含めた医療アクセスの比べ方。診療所の密度・病院の有無・医師数を重ねる実データの絞り込み例と、診療科・夜間体制の最終確認を示します。",
};

export default function Page() {
  const all = getMunicipalities2025();
  const clinicPer10k = (c: (typeof all)[number]) =>
    c.population > 0 ? ((c.clinicCount ?? 0) / c.population) * 10000 : 0;
  const doctorsPer100k = (c: (typeof all)[number]) =>
    c.population > 0 ? ((c.doctorsCount ?? 0) / c.population) * 100000 : 0;
  const median = (values: number[]) => {
    const s = [...values].sort((a, b) => a - b);
    return s[Math.floor(s.length / 2)];
  };
  const medianClinic = median(all.map(clinicPer10k));
  const medianDoctors = median(all.map(doctorsPer100k));
  const noHospital = all.filter((c) => c.hospitalCount === 0);

  // 絞り込み例(実データで計算): 人口規模→病院の有無→診療所密度→医師数
  const step1 = all.filter((c) => c.population >= 30000 && c.population <= 100000);
  const step2 = step1.filter((c) => (c.hospitalCount ?? 0) >= 1);
  const step3 = step2.filter((c) => clinicPer10k(c) >= 8);
  const step4 = step3.filter((c) => doctorsPer100k(c) >= 150);
  const examples = [...step4]
    .sort((a, b) => clinicPer10k(b) - clinicPer10k(a))
    .slice(0, 10);

  return (
    <main style={wrap}>
      <h1 style={h1}>医療アクセスで比べる手順</h1>
      <p style={p}>
        このガイドは、老後の介護まで含む
        <Link prefetch={false} href="/guides/elderly-healthcare" style={link}>
          老後の医療体制で比べる手順
        </Link>
        とは担当が違います。こちらは年齢を問わない日常の通院全般、
        つまり子どもの発熱、持病の定期通院、歯科、薬局、そして救急までを
        対象にします。結論を先に言うと、統計で比べられるのは
        「受け皿の密度」までで、実際に困る場面で使えるかどうかは
        診療科・夜間休日の体制・所要時間で決まります。
      </p>

      <h2 style={h2}>通院パターンを先に決める</h2>
      <p style={p}>
        医療アクセスの必要量は世帯でまったく違います。まず次のどれに
        当たるかを決めてください。条件が決まらないまま密度の高い街を探すと、
        使わない受け皿の厚さで候補を選ぶことになります。
      </p>
      <ul style={ul}>
        <li>乳幼児がいる: 小児科の有無と、夜間・休日の小児救急までの距離が最優先</li>
        <li>持病で定期通院がある: 通う診療科があるか、紹介先の病院と連携しているか</li>
        <li>妊娠・出産の予定がある: 産科・分娩施設は自治体をまたぐことが多く、通院圏で見る</li>
        <li>健康で通院は年数回: 日常のかかりつけと歯科・薬局が身近にあれば足りることが多い</li>
        <li>車を運転しない: 距離ではなく、バス・徒歩で通える範囲にあるかが決め手</li>
      </ul>

      <h2 style={h2}>受け皿を日常・入院・救急の層で見る</h2>
      <h3 style={h3}>層1: 日常の通院(診療所・歯科・薬局)</h3>
      <p style={p}>
        診療所は20床未満の施設で、日常のかかりつけの受け皿です。
        人口1万人あたり診療所数の全国中央値は約{fmt1(medianClinic)}施設です。
        歯科医師数
        と
        薬剤師数
        もあわせて見ると、歯科と薬局の受け皿の当たりが付きます。
        ただし密度は自治体全体の平均で、住む地区から通えるかは別問題です。
      </p>
      <h3 style={h3}>層2: 入院・専門医療(病院)</h3>
      <p style={p}>
        病院は20床以上の入院施設です。全国{fmtInt(all.length)}市区町村のうち
        病院が0の自治体は{fmtInt(noHospital.length)}ありますが、それだけで
        医療が薄いとは言えません。隣の市の中核病院を通院圏にしている街では、
        自自治体に病院がなくても入院・専門医療へのアクセスは保たれます。
        <Link prefetch={false} href="/ranking/hospital" style={link}>
          病院数ランキング
        </Link>
        は「入院施設が地元にあるか」を見る道具で、医療全体の評価ではありません。
      </p>
      <h3 style={h3}>層3: 医師の密度(勤務地ベースの読み方)</h3>
      <p style={p}>
        <Link prefetch={false} href="/ranking/doctors" style={link}>
          医師数ランキング
        </Link>
        の医師数は勤務地ベースで、大学病院や大規模病院のある自治体に集中します。
        人口10万人あたりの全国中央値は約{fmtInt(medianDoctors)}人ですが、
        中央値との差だけで安心・不安を判断しないでください。
        医師密度は「地域の中核病院が置かれているか」の信号として読むのが
        適切です。
      </p>

      <h2 style={h2}>密度の条件を重ねた候補</h2>
      <div style={card}>
        <strong>絞り込み例(このページの実データ計算)</strong>
        <ol style={{ ...ol, marginBottom: 0 }}>
          <li>全国{fmtInt(all.length)}市区町村</li>
          <li>人口3万〜10万人に絞ると{fmtInt(step1.length)}自治体</li>
          <li>病院が1つ以上ある自治体に絞ると{fmtInt(step2.length)}自治体</li>
          <li>
            人口1万人あたり診療所数が8施設以上(全国中央値約{fmt1(medianClinic)}施設を
            上回る条件)に絞ると{fmtInt(step3.length)}自治体
          </li>
          <li>
            人口10万人あたり医師数が150人以上(全国中央値約{fmtInt(medianDoctors)}人と
            ほぼ同じ水準)に絞ると{fmtInt(step4.length)}自治体
          </li>
        </ol>
        <p style={{ ...p, marginBottom: 0 }}>
          医療の条件を重ねても{fmtInt(step4.length)}自治体残ります。
          医療だけで候補は決まらないため、住まい・仕事・交通の条件で
          母集団を先に絞り、医療は「薄くないか」の確認に使うのが実務的です。
        </p>
      </div>
      <p style={p}>
        条件を満たす{fmtInt(step4.length)}自治体のうち、人口1万人あたり
        診療所数が多い順の10自治体です。
      </p>
      <div style={tableWrap}>
        <table style={table}>
          <thead>
            <tr>
              <th style={th}>自治体</th>
              <th style={th}>人口(2025年)</th>
              <th style={th}>病院数</th>
              <th style={th}>診療所/人口1万人</th>
              <th style={th}>医師/人口10万人</th>
              <th style={th}>歯科医師/人口10万人</th>
              <th style={th}>薬剤師/人口10万人</th>
            </tr>
          </thead>
          <tbody>
            {examples.map((c) => (
              <tr key={c.code}>
                <td style={td}>
                  <Link prefetch={false} href={`/city/${c.code}`} style={link}>
                    {c.name}
                  </Link>
                </td>
                <td style={td}>{fmtInt(c.population)}人</td>
                <td style={td}>{fmtInt(c.hospitalCount ?? 0)}施設</td>
                <td style={td}>{fmt1(clinicPer10k(c))}施設</td>
                <td style={td}>{fmtInt(doctorsPer100k(c))}人</td>
                <td style={td}>
                  {fmtInt(((c.dentistsCount ?? 0) / c.population) * 100000)}人
                </td>
                <td style={td}>
                  {fmtInt(((c.pharmacistsCount ?? 0) / c.population) * 100000)}人
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p style={p}>
        東京都千代田区の値が突出しているのは、昼間に働く人のための
        診療所・病院が集まっているためで、住む人の受け皿の厚さとは
        意味が違います。残りは地方の中核的な市が並びます。
        密度の上位をそのまま候補にするのではなく、自分の通院パターンに
        合う診療科があるかを次に確かめてください。
      </p>
      <div style={noteBox}>
        <strong>救急の扱い:</strong>
        救急対応の可否や受け入れ体制は、当サイトの統計には含まれません。
        病院数が多くても、救急告示の有無、夜間・休日の当番体制、
        必要な診療科の有無で実質は変わります。候補地については、
        自治体・消防の公表情報と、実際に使う病院までの所要時間で
        確認してください。
      </div>

      <EditorialLog
        title="日常通院の受け皿が厚い中規模の街を残す"
        premise="前提: 人口3万〜10万人、病院が1つ以上、人口1万人あたり診療所8施設以上、人口10万人あたり医師150人以上を、運営者がこのページの実データ計算で重ねました。"
        steps={[
          `全国${fmtInt(all.length)}市区町村から開始`,
          `人口3万〜10万人で${fmtInt(step1.length)}自治体`,
          `病院1つ以上で${fmtInt(step2.length)}自治体`,
          `診療所密度8以上で${fmtInt(step3.length)}自治体`,
          `医師数150人以上で${fmtInt(step4.length)}自治体`,
        ]}
        finalCandidates={`${examples.map((c) => c.name).join('、')}`}
        checks={["必要な診療科の有無", "夜間・休日の救急体制", "自宅から病院までの所要時間"]}
      />
      <h2 style={h2}>診療科と時間帯で最後に確かめる</h2>
      <p style={p}>
        候補が数自治体まで絞れたら、統計ではなく住所単位の確認に移ります。
        <Link prefetch={false} href="/compare" style={link}>
          自治体比較ツール
        </Link>
        で候補同士の密度を並べたうえで、次のチェックリストを
        医療機関と自治体の公表情報、地図の所要時間で確かめてください。
        介護まで含めた老後の体制は
        <Link prefetch={false} href="/guides/elderly-healthcare" style={link}>
          老後の医療体制で比べる手順
        </Link>
        で別に確認します。
      </p>
      <Checklist
        items={[
          "必要な診療科(小児科・産科・持病の科など)が、通える範囲にあるか",
          "夜間・休日に受診できる医療機関と、その当番体制の公表情報",
          "救急対応病院までの所要時間(夜間・混雑時を含む)と、搬送先の目安",
          "かかりつけ候補の診療所・歯科・薬局までの距離と、車なしで通えるか",
          "紹介が必要な専門医療は、どの病院へ、どのくらいの時間で通うか",
          "子どもの医療費助成の対象年齢と窓口負担(自治体の公式情報)",
          "訪問診療・オンライン診療に対応する医療機関が地域にあるか(必要な場合)",
          "隣接自治体の病院を使う前提なら、境界を越えた通院が現実的か",
        ]}
      />

      <h2 style={h2}>医療の密度から言えること</h2>

      <h2 style={h2}>反例: 医師密度が高い街でも、夜間の小児救急は別問題</h2>
      <p style={p}>
        医師密度は勤務地ベースの集計で、大学病院や研究機関のある自治体では住民向けの受け皿以上に数値が跳ね上がります。
        日常の通院、入院、救急は層が違うため、密度の上位であることは救急・夜間体制の証拠にはなりません。
        乳幼児がいる世帯では、小児の入院・救急を24時間受けられる病院が医療圏のどこにあるかが、
        診療所の密度より優先順位を決めることがあります。候補を絞った後は、県の地域保健医療計画で
        医療圏ごとの役割分担を確認し、かかりつけ候補の診療科・夜間休日対応・紹介先までを
        医療機関の公表情報で確かめてください。隣接市の病院が通院圏にある場合は、
        自治体境界ではなく移動時間で受け皿を数える読み替えも必要です。
      </p>

      <PrimarySourceQuote
        source="新潟県「第8次新潟県地域保健医療計画（小児医療）」"
        quote="小児の症状に応じた専門的な医療や、入院を要する小児の救急医療を24時間受けることができる。"
        href="https://www.pref.niigata.lg.jp/uploaded/life/804153_2565171_misc.pdf"
        reading="これは計画の「第二次小児医療」における目指す状態の記述であり、現時点で全地域で実現していることの保証ではありません。その区別自体が読み方の要点です。県の医療計画でも初期・第二次・第三次という層構造で設計されているため、候補地が属する医療圏で第二次救急の役割をどの病院が担う計画になっているかを県計画で確かめる、という次の確認行動に直結します。"
      />

      <DecisionTable
        ok={[
          "診療所・歯科・薬局の密度で、日常の受け皿が薄くないか当たりを付けること",
          "病院の有無と医師密度で、地域の中核病院が置かれているかを読むこと",
          "条件を重ねたときに残る自治体数で、医療条件の厳しさを調整すること",
        ]}
        ng={[
          "医師密度の高さから、必要な診療科がそろっていると決めること",
          "病院が0の自治体を、医療アクセスが悪いと決めること(隣接市の病院が通院圏の場合があります)",
          "密度の上位を、救急・夜間体制が整っている証拠として扱うこと",
        ]}
      />
      <SourceNote>
        人口は総務省統計局「令和7年国勢調査」(確定値)、病院・診療所数は
        厚生労働省「医療施設調査」(2023年)、医師・歯科医師・薬剤師数は
        e-Stat「社会・人口統計体系」市区町村データ(医師・歯科医師・薬剤師統計、
        2022年)です。密度は2025年人口で換算しています。
        救急体制・診療科・夜間休日の対応は統計に含まれないため、
        医療機関と自治体の公表情報で確認してください。
      </SourceNote>

      <CorrectionBox guideTitle="医療アクセスで比べる手順" />
      <GuideNav current="/guides/medical-access" />
    </main>
  );
}
