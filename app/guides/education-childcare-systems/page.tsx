import type { Metadata } from "next";
import Link from "next/link";
import { getMunicipalities2025 } from "@/lib/city2025";
import {
  wrap, h1, h2, h3, p, ul, ol, link, card, noteBox,
  tableWrap, table, th, td, GuideNav, Checklist, DecisionTable, SourceNote, EditorialLog, PrimarySourceQuote, CorrectionBox,
  fmtInt, fmt1,
} from "../shared";

export const metadata: Metadata = {
  alternates: { canonical: "/guides/education-childcare-systems" },
  title: "教育・子育て制度で比べる手順｜保育・学校・支援制度の確認順",
  description:
    "移住先の絞り込みではなく制度そのものの比べ方。保育施設の密度・学校数・教育費という統計の入口と、医療費助成・保育料・学童など自治体ごとに違う制度を公式資料で比べる確認順を示します。",
};

export default function Page() {
  const all = getMunicipalities2025();
  const childShare = (c: (typeof all)[number]) =>
    c.population > 0 ? (c.childPopulation / c.population) * 100 : 0;
  const daycarePer1k = (c: (typeof all)[number]) =>
    c.childPopulation > 0 ? (c.daycareCount ?? 0) / (c.childPopulation / 1000) : 0;
  const educationPerCapita = (c: (typeof all)[number]) =>
    c.population > 0 ? ((c.educationExpense ?? 0) * 1000) / c.population : 0;
  const medianDaycare = (() => {
    const s = all.map(daycarePer1k).sort((a, b) => a - b);
    return s[Math.floor(s.length / 2)];
  })();
  const noElementary = all.filter((c) => c.elementarySchoolCount === 0).length;
  const noDaycare = all.filter((c) => c.daycareCount === 0).length;

  // 絞り込み例(実データで計算): 人口規模→子ども割合→保育施設の密度
  const step1 = all.filter((c) => c.population >= 30000 && c.population <= 300000);
  const step2 = step1.filter((c) => childShare(c) >= 12);
  const step3 = step2.filter((c) => daycarePer1k(c) >= 2);
  const examples = [...step3]
    .sort((a, b) => educationPerCapita(b) - educationPerCapita(a))
    .slice(0, 10);

  return (
    <main style={wrap}>
      <h1 style={h1}>教育・子育て制度で比べる手順</h1>
      <p style={p}>
        このガイドは、
        <Link prefetch={false} href="/guides/child-rearing-migration" style={link}>
          子育て世帯の移住先を絞る手順
        </Link>
        とは担当が違います。あちらは移住先の候補を絞る手順、こちらは
        保育・学校・支援制度そのものを比べる手順です。結論を先に言うと、
        統計で比べられるのは施設の密度と支出の水準までで、
        実際にいくらかかるか、入れるかどうかは自治体の制度と
        世帯の条件で決まります。統計は入口、制度の公式資料が本番です。
      </p>

      <h2 style={h2}>年齢で比べる制度が決まる</h2>
      <ul style={ul}>
        <li>0〜2歳: 保育施設の定員と待機児童、保育料の算定、育児休業との接続</li>
        <li>3〜5歳: 保育・幼児教育の無償化の対象範囲と、自治体独自の上乗せ</li>
        <li>小学生: 学童保育の定員と待機、通学距離、学校給食の費用負担</li>
        <li>中学生以上: 学校の規模と統廃合の計画、部活動や通学手段</li>
        <li>全年代共通: 子ども医療費助成の対象年齢と窓口負担</li>
      </ul>
      <p style={p}>
        年齢が決まらないまま「子育て支援が手厚い街」を探すと、
        自分の世帯が使わない制度の厚さで候補を選ぶことになります。
        まず使う制度を特定し、その制度だけを候補同士で比べるのが順序です。
      </p>

      <h2 style={h2}>統計の入口は密度・学校数・教育費</h2>
      <h3 style={h3}>入口1: 保育施設の密度</h3>
      <p style={p}>
        <Link prefetch={false} href="/ranking/daycare" style={link}>
          保育施設ランキング
        </Link>
        の子ども1,000人あたり保育施設数の全国中央値は約{fmt1(medianDaycare)}施設です。
        ただしこれは<strong>施設数</strong>であって定員ではありません。
        大きな園が少ない街と小さな園が多い街は同列に比べられず、
        分母の0〜14歳人口は実際に保育を使う0〜5歳の多さともずれます。
        保育施設が0の自治体は全国に{fmtInt(noDaycare)}ありますが、
        近隣自治体の施設を使う前提の地域もあります。
        密度は「受け皿が薄くないか」の目安にとどめてください。
      </p>
      <h3 style={h3}>入口2: 学校数と規模</h3>
      <p style={p}>
        小学校が0の自治体は全国に{fmtInt(noElementary)}あります。
        学校数は通学距離の目安にはなりますが、1校あたりの児童数が
        多い街と少ない街では、学校生活の前提が違います。
        学校の混み具合に関するランキング
        と自治体ページで規模の当たりを付け、統廃合の計画は
        教育委員会の公表資料で確認してください。
      </p>
      <h3 style={h3}>入口3: 教育費の水準</h3>
      <p style={p}>
        住民1人あたり教育費ランキング
        は、自治体の教育費を人口で割った値です。学校の建設・改修の年に
        跳ね上がるため、単年の高さは「教育に力を入れている」証拠には
        なりません。複数年の推移と、何に使われているか
        (施設整備か、支援員の配置か、給食費の補助か)を決算資料で
        分けて読む指標です。
      </p>

      <h2 style={h2}>制度比較の対象を絞る</h2>
      <div style={card}>
        <strong>絞り込み例(このページの実データ計算)</strong>
        <ol style={{ ...ol, marginBottom: 0 }}>
          <li>全国{fmtInt(all.length)}市区町村</li>
          <li>人口3万〜30万人に絞ると{fmtInt(step1.length)}自治体</li>
          <li>子ども人口割合12%以上に絞ると{fmtInt(step2.length)}自治体</li>
          <li>
            子ども1,000人あたり保育施設数が2施設以上
            (全国中央値約{fmt1(medianDaycare)}施設とほぼ同じ水準以上)に絞ると
            {fmtInt(step3.length)}自治体
          </li>
        </ol>
        <p style={{ ...p, marginBottom: 0 }}>
          子どもが多く保育の受け皿も薄くない、という条件を重ねると
          候補は{fmtInt(step3.length)}自治体まで減ります。ここから先は
          統計ではなく、制度の公式資料で1自治体ずつ比べる段階です。
        </p>
      </div>
      <p style={p}>
        条件を満たす{fmtInt(step3.length)}自治体のうち、住民1人あたり
        教育費が高い順の10自治体です。
      </p>
      <div style={tableWrap}>
        <table style={table}>
          <thead>
            <tr>
              <th style={th}>自治体</th>
              <th style={th}>人口(2025年)</th>
              <th style={th}>子ども割合</th>
              <th style={th}>保育施設/子ども1,000人</th>
              <th style={th}>小学校数</th>
              <th style={th}>中学校数</th>
              <th style={th}>教育費/住民1人(円)</th>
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
                <td style={td}>{fmt1(childShare(c))}%</td>
                <td style={td}>{fmt1(daycarePer1k(c))}施設</td>
                <td style={td}>{fmtInt(c.elementarySchoolCount ?? 0)}校</td>
                <td style={td}>{fmtInt(c.juniorHighSchoolCount ?? 0)}校</td>
                <td style={td}>{fmtInt(educationPerCapita(c))}円</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p style={p}>
        東京の区と沖縄の市が混ざります。教育費の上位は、施設整備の
        タイミングや人口構成の影響を受けるため、この表は
        「教育が充実した街の順位」ではありません。候補に残すかどうかは、
        次の制度確認で決めてください。
      </p>
      <div style={noteBox}>
        <strong>出生率との関係:</strong>
        <Link prefetch={false} href="/ranking/birth-rate" style={link}>
          合計特殊出生率
        </Link>
        は2018〜2022年の5年計で、制度の手厚さの結果を直接示すものでは
        ありません。出生率の高さで制度を評価せず、制度そのものを
        公式資料で比べるのが確実です。
      </div>

      <h2 style={h2}>公式資料で制度を比べる確認順</h2>
      <ol style={ol}>
        <li>
          子ども医療費助成: 対象年齢、所得制限、窓口負担の有無。
          自治体で差が最も出やすい制度の1つです。
        </li>
        <li>
          保育: 待機児童数、入園基準、保育料の算定方法、
          希望する園の定員と空き。自治体の保育担当の公表情報が正本です。
        </li>
        <li>
          学童保育: 定員と待機の有無、利用料、開所時間。
          小学校入学後の生活を左右します。
        </li>
        <li>
          学校: 通学区域と距離、給食費の負担、統廃合の計画。
          住所が決まらないと通う学校も決まりません。
        </li>
        <li>
          独自支援: 出産・入学の給付や補助が、単年度事業か継続制度か。
          財政の土台は
          <Link prefetch={false} href="/guides/stable-finance-towns" style={link}>
            財政が安定した街を探す手順
          </Link>
          で確認します。
        </li>
      </ol>
      <p style={p}>
        候補が2つに絞れたら
        <Link prefetch={false} href="/compare" style={link}>
          自治体比較ツール
        </Link>
        で人口・財政・医療を並べ、制度の差は上の確認順で1つずつ
        公式資料に当たってください。図書館の受け皿は
        図書館数ランキング
        が入口になります。
      </p>

      <h2 style={h2}>制度の最終確認は世帯条件で</h2>
      <Checklist
        items={[
          "子どもの年齢に合わせて、使う制度を特定したうえで比べているか",
          "子ども医療費助成の対象年齢・所得制限・窓口負担を公式情報で確認したか",
          "保育の待機児童数・入園基準・保育料を、自分の世帯条件で確認したか",
          "学童保育の定員・待機・利用料・開所時間を確認したか",
          "通学区域と学校までの距離、給食費の負担を確認したか",
          "学校の統廃合計画を教育委員会の公表資料で確認したか",
          "独自支援は単年度事業か継続制度か、申請期限と条件を確認したか",
          "教育費の水準は単年ではなく、複数年の推移と使い道で読んだか",
        ]}
      />

      <h2 style={h2}>制度の厚さを統計で決めてよい範囲</h2>

      <h2 style={h2}>反例: いま学校が多い街でも、就学期間のうちに統廃合が進むことがある</h2>
      <p style={p}>
        学校数は通学距離の目安にはなりますが、子どもの就学期間は6〜9年にわたります。
        現在の学校数や近さだけで判断すると、入学後に通学先が変わるリスクを見落とします。
        候補地では教育委員会の学校規模適正化・適正配置の方針を確認し、対象校がどう位置付けられているかを
        見てから住まいを決めてください。保育についても、施設の密度と入園のしやすさは別で、
        待機児童の有無、定員、入園基準、学童保育の定員までが公式資料で確認すべき範囲です。
        医療費助成や保育料の自治体単独上乗せは財政状況で変わり得るため、
        制度の有無だけでなく、対象年齢と所得制限、継続の見通しまで含めて比べることが、
        統計の入口の先にある最終確認です。
      </p>

      <PrimarySourceQuote
        source="長門市教育委員会「学校規模適正化の検討の進め方に関する基本方針」"
        quote="小学校で全11校中10校、中学校で全5校中3校が、「適正規模に近づけることの適否を速やかに検討する必要がある」学校に区分されることが見込まれています"
        href="https://www.city.nagato.yamaguchi.jp/uploaded/attachment/32883.pdf"
        reading="令和11年度時点の見込みとして述べられた文の一部です。現在の学校数が数年で大きく変わり得ることの実例であり、移住・転居の判断では現在の学校数や近さだけでなく、教育委員会の適正配置方針で対象校がどう位置付けられているかを確認しないと、入学後に通学先が変わるリスクを見落とします。"
      />

      <EditorialLog
        title="中規模の街で、子どもが多く保育施設の密度が高い候補を残す"
        premise="前提: 人口3万〜30万人、子ども割合12%以上、子ども1,000人あたり保育施設数が2以上の自治体を、編集部がこのページの実データ計算で絞りました。"
        steps={[
          `全国${fmtInt(all.length)}市区町村から開始`,
          `人口3万〜30万人で${fmtInt(step1.length)}自治体`,
          `子ども割合12%以上で${fmtInt(step2.length)}自治体`,
          `保育施設の密度2以上で${fmtInt(step3.length)}自治体`,
        ]}
        finalCandidates={`${examples.map((c) => c.name).join('、')}`}
        checks={["保育の定員と待機児童", "学校の適正配置方針", "学童保育の定員"]}
      />

      <DecisionTable
        ok={[
          "保育施設の密度で、受け皿が薄くないか当たりを付けること",
          "学校数で通学距離の目安を付け、統廃合計画の確認に進むこと",
          "条件を重ねたときに残る自治体数で、制度確認の対象を絞ること",
        ]}
        ng={[
          "保育施設数の多さから、保育園に入れると決めること(定員と入園基準で決まります)",
          "教育費の単年の高さから、教育が充実していると決めること",
          "出生率の高さから、子育て制度が手厚いと決めること",
        ]}
      />
      <SourceNote>
        人口・子ども人口は総務省統計局「令和7年国勢調査」(確定値)、
        保育施設数は統計センター SSDSE-市区町村(元データは社会福祉施設等調査、
        2023年)、教育費は総務省「地方財政状況調査」(2022年度決算)、
        出生率は厚生労働省「人口動態保健所・市区町村別統計」
        (2018〜2022年の5年計)です。医療費助成・保育料・学童の定員など
        制度の内容は統計に含まれないため、自治体の公式資料で確認してください。
      </SourceNote>

      <CorrectionBox guideTitle="教育・子育て制度で比べる手順" />
      <GuideNav current="/guides/education-childcare-systems" />
    </main>
  );
}
