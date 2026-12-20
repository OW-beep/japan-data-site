import type { Metadata } from "next";
import Link from "next/link";
import { getMunicipalities2025 } from "@/lib/city2025";
import AffiliateSlot from "@/components/AffiliateSlot";
import {
  wrap, h1, h2, h3, p, ol, link, card, noteBox,
  tableWrap, table, th, td, GuideNav, Checklist, DecisionTable, SourceNote, EditorialLog, PrimarySourceQuote, CorrectionBox, fmtInt, fmt1,
} from "../shared";

export const metadata: Metadata = {
  alternates: { canonical: "/guides/child-rearing-migration" },
  title: "子育て世帯の移住先をデータで絞る手順｜条件設定から最終確認まで",
  description:
    "子育て世帯の移住先を、人口規模・子ども人口割合・20代の純移動・保育施設の密度・将来推計人口で絞り込む手順。実データの絞り込み例と、出生率や保育施設数の誤解ポイント、最終確認チェックリストつき。",
};

export default function Page() {
  const all = getMunicipalities2025();
  const childShare = (c: (typeof all)[number]) =>
    c.population > 0 ? (c.childPopulation / c.population) * 100 : 0;
  const nationalChildShare =
    (all.reduce((s, c) => s + c.childPopulation, 0) /
      all.reduce((s, c) => s + c.population, 0)) *
    100;

  // 絞り込み例(実データで計算)
  const step1 = all.filter((c) => c.population >= 30000 && c.population <= 300000);
  const step2 = step1.filter((c) => childShare(c) >= 12);
  const step3 = step2.filter((c) => (c.youngAdultNetMigration ?? 0) > 0);
  const examples = [...step3]
    .filter((c) => c.daycareCount != null && c.childPopulation > 0)
    .sort(
      (a, b) =>
        (b.daycareCount ?? 0) / (b.childPopulation / 1000) -
        (a.daycareCount ?? 0) / (a.childPopulation / 1000)
    )
    .slice(0, 10);
  // 条件の感度: 子ども割合のしきい値を上げたときの残り方
  const step2Strict = step1.filter((c) => childShare(c) >= 13);
  const step3Strict = step2Strict.filter(
    (c) => (c.youngAdultNetMigration ?? 0) > 0
  );

  return (
    <main style={wrap}>
      <h1 style={h1}>子育て世帯の移住先をデータで絞る手順</h1>
      <p style={p}>
        「子育てしやすい街ランキング」の上位は、たいてい大都市の中心区か、
        出生率の高い離島・地方の町です。どちらも、家賃・通勤・実家との距離と
        いった自分の条件に合うとは限りません。ランキングは答えではなく、
        候補を絞る途中の道具です。このガイドでは、条件を決めて母集団を絞り、
        3つのふるいを通して候補を数十まで減らし、最後に公式情報と現地で
        確認するまでの手順を示します。
      </p>

      <h2 style={h2}>最初に線を引く: 統計で分かる範囲</h2>
      <p style={p}>
        統計で分かるのは「子どもが多いか」「若い世代が集まっているか」
        「保育施設の密度はどうか」「将来人口はどう見込まれるか」までです。
        保育園に入れるかどうか(待機児童・入園基準)、医療費助成の対象年齢、
        学童保育の定員、通勤時間、家賃は、自治体の公式情報と現地確認でしか
        分かりません。データは候補を絞るために使い、決定は最後の確認で
        行うのがこの手順の前提です。
      </p>

      <h2 style={h2}>暮らしの条件から母集団を決める</h2>
      <p style={p}>
        最初に決めるのは指標ではなく暮らしの条件です。たとえば
        「人口3万〜30万人の中規模の街」「実家のある県内」「通勤圏内」。
        条件を決めたら、
        <Link prefetch={false} href="/data" style={link}>
          CSVデータ
        </Link>
        で母集団を絞ります。全国1,741市区町村から探すのと、
        条件に合う数百から探すのでは、後の作業量がまったく違います。
      </p>
      <div style={card}>
        <strong>絞り込み例(このページの実データ計算)</strong>
        <ol style={{ ...ol, marginBottom: 0 }}>
          <li>全国{fmtInt(all.length)}市区町村</li>
          <li>人口3万〜30万人に絞ると{fmtInt(step1.length)}自治体</li>
          <li>
            子ども人口割合12%以上(全国平均は{fmt1(nationalChildShare)}%)に絞ると
            {fmtInt(step2.length)}自治体
          </li>
          <li>20代の純移動がプラス(若い世代が流入超過)に絞ると{fmtInt(step3.length)}自治体</li>
        </ol>
        <p style={{ ...p, marginBottom: 0 }}>
          ここまでで候補は{fmtInt(step3.length)}自治体です。あとは1つずつ
          自治体ページと比較ツールで見比べられる規模になります。
        </p>
      </div>

      <h2 style={h2}>3つのふるい: 子ども・若い世代・保育の受け皿</h2>
      <h3 style={h3}>ふるい1: 子どもが実際に多いか(子ども人口割合)</h3>
      <p style={p}>
        <Link prefetch={false} href="/ranking/child" style={link}>
          子ども人口割合ランキング
        </Link>
        で、候補の子ども割合を確認します。割合が高い街は、同世代の子育て世帯が
        多く、保育・学校・公園などの需要が行政に届きやすい環境です。
        ただし割合だけでなく子どもの実数も見てください。割合が高くても
        実数が減り続けている街では、学校の統廃合が進む場合があります。
      </p>
      <h3 style={h3}>ふるい2: 若い世代が集まっているか(20代の純移動)</h3>
      <p style={p}>
        <Link prefetch={false} href="/ranking/young-adult-migration" style={link}>
          20代純移動率ランキング
        </Link>
        は、進学・就職期の若者が流入超過かを示します。子育て世代そのものの
        移動ではありませんが、「若い人が選んで集まる街か」の勢いを見る指標です。
        大学のある街では入学で増えて卒業で減る循環が含まれる点に注意してください。
      </p>
      <h3 style={h3}>ふるい3: 保育の受け皿の密度(子ども1,000人あたり保育施設数)</h3>
      <p style={p}>
        <Link prefetch={false} href="/ranking/daycare" style={link}>
          保育施設ランキング
        </Link>
        で密度を確認します。ここで大事な誤解ポイントが2つあります。
        第一に、これは<strong>施設数</strong>であって定員(受け入れ人数)ではありません。
        大きな園が少ない街と小さな園が多い街は同列に比べられません。
        第二に、分母は0〜14歳人口なので、実際に保育を使う0〜5歳の多さとは
        ずれます。密度は「受け皿が薄くないか」の目安にとどめ、
        入園可否は自治体の待機児童数と入園基準で確認してください。
      </p>

      <h2 style={h2}>条件を満たした自治体を眺める</h2>
      <p style={p}>
        上の条件(人口3万〜30万人・子ども割合12%以上・20代純移動プラス)を
        満たす{fmtInt(step3.length)}自治体のうち、子ども1,000人あたり保育施設数が
        多い順の10自治体です。
      </p>
      <div style={tableWrap}>
        <table style={table}>
          <thead>
            <tr>
              <th style={th}>自治体</th>
              <th style={th}>人口(2025年)</th>
              <th style={th}>子ども割合</th>
              <th style={th}>20代純移動</th>
              <th style={th}>保育施設/子ども1,000人</th>
              <th style={th}>合計特殊出生率</th>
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
                <td style={td}>+{fmtInt(c.youngAdultNetMigration ?? 0)}人</td>
                <td style={td}>
                  {fmt1((c.daycareCount ?? 0) / (c.childPopulation / 1000))}施設
                </td>
                <td style={td}>{c.birthRate != null ? c.birthRate.toFixed(2) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p style={p}>
        沖縄の市町と東京の区・市が混ざっていることに注目してください。
        同じ条件を満たしても、暮らしの前提(家賃、通勤、気候、実家との距離)は
        まったく違います。だからこそ「暮らしの条件」が先に来ます。
        条件を「関東の通勤圏」などに変えれば、残る候補は大きく変わります。
      </p>
      <div style={noteBox}>
        <strong>出生率の読み方:</strong>
        合計特殊出生率(
        <Link prefetch={false} href="/ranking/birth-rate" style={link}>
          出生率ランキング
        </Link>
        )は2018〜2022年の5年計で、直近単年の全国値とは比べられません。
        また出生率が高くても、若い女性の実数が少なければ子どもの数は増えません。
        「出生率が高い=子育て世帯が多い」ではなく、子ども割合と実数で
        確かめるのが確実です。
      </div>

      <PrimarySourceQuote
        source="明石市「第3期 明石市子ども・子育て支援事業計画」策定資料(2025年3月10日)"
        quote="すべてのこどもたちを まちのみんなで こども目線で 本気で応援"
        href="https://www.city.akashi.lg.jp/documents/38337/5070310bunkou09.pdf"
        reading="これは計画の基本理念で、計画期間は2025年度から2029年度の5年間、構成には「量の見込み及び確保方策」の章があります。つまり候補自治体では、理念の言葉ではなく、その章で保育の量の見込みと確保策がどう置かれているかを見るのが一次情報の使い方です。施設数の密度だけでは、需要に対して定員をどう増やす計画かは分かりません。"
      />
      <h2 style={h2}>将来人口と財政を後から重ねる</h2>
      <p style={p}>
        候補が数十まで絞れたら、自治体ページの将来推計人口で
        「2050年に人口がどう見込まれるか」を確認します。推計は前提条件つきの
        試算で確定した未来ではありませんが、子ども人口の見通しは
        学校や保育施設の維持を考える材料になります。
      </p>
      <p style={p}>
        あわせて
        <Link prefetch={false} href="/guides/stable-finance-towns" style={link}>
          財政が安定した街を探す手順
        </Link>
        の4指標で、子育て支援を続けられる財政の余裕があるかも見てください。
        独自指標の
        子育て世代吸引力指数
        は、保育施設の密度・20代純移動・婚姻率を合成したものですが、
        婚姻率と移動は都市部で高く出やすく上位は大都市の区が占めます。
        重みを変えると上位10の半分が入れ替わることも感度分析で確認できているため
        (
        <Link prefetch={false} href="/methodology" style={link}>
          算出方法
        </Link>
        )、順位そのものではなく構成指標を見る道具として使ってください。
      </p>

      <h2 style={h2}>最後の2つは公式情報と現地で決める</h2>
      <p style={p}>
        最終候補が2つになったら
        <Link prefetch={false} href="/compare" style={link}>
          自治体比較ツール
        </Link>
        で人口・財政・医療などを並べ、
        <Link prefetch={false} href="/tools/match" style={link}>
          街えらびマッチング
        </Link>
        で重視条件との相性も確かめます。そのうえで、次のチェックリストを
        自治体の公式サイトと現地で確認してください。データで絞る作業は、
        ここまでの準備です。
      </p>
      <Checklist
        items={[
          "保育園の待機児童数と入園基準(自治体公表の最新値)、希望する園の定員と空き",
          "医療費助成の対象年齢と所得制限、子ども医療の窓口負担",
          "学童保育の定員と待機の有無、小学校までの距離と通学路の安全",
          "小児科・救急対応の病院までの所要時間(夜間・休日を含む)",
          "家賃・住宅価格と、通勤時間の実測(平日朝の混雑時)",
          "子育て支援策(給付・補助)は単年度の事業か、継続する制度か",
          "将来推計人口と学校統廃合の計画(自治体の教育委員会の公表資料)",
          "実際に住む地区を歩き、公園・買い物・坂道・夜の明るさを確認したか",
        ]}
      />
      <p style={p}>
        候補の自治体で数値が低い分野があっても、それはその街の伸びしろであり、
        条件に合わないという意味ではありません。自分の暮らしで譲れない条件を
        先に決め、データはその条件に合う候補を見つけるために使う。
        それがこの手順の要点です。
      </p>

      <h2 style={h2}>条件の置き方で候補はどう変わるか</h2>
      <p style={p}>
        絞り込み例の条件は絶対の基準ではありません。子ども人口割合の
        しきい値を12%から13%に上げると、人口3万〜30万人の母集団では
        {fmtInt(step2.length)}自治体から{fmtInt(step2Strict.length)}自治体に減り、
        20代純移動プラスの条件まで重ねると{fmtInt(step3Strict.length)}自治体に
        なります。候補が多すぎるときはしきい値を上げる、少なすぎるときは
        人口規模の範囲を広げる、という調整を
        <Link prefetch={false} href="/data" style={link}>
          CSVデータ
        </Link>
        で試してください。しきい値の根拠は「全国平均より子どもが多いか」
        という相対的な目安で、それ自体に合否の意味はありません。
      </p>
      <p style={p}>
        費用面は
        <Link prefetch={false} href="/guides/relocation-costs" style={link}>
          移住費用で比べる手順
        </Link>
        、制度面は
        <Link prefetch={false} href="/guides/education-childcare-systems" style={link}>
          教育・子育て制度で比べる手順
        </Link>
        、日常の通院は
        <Link prefetch={false} href="/guides/medical-access" style={link}>
          医療アクセスで比べる手順
        </Link>
        、車の要否は
        <Link prefetch={false} href="/guides/transport-car-dependence" style={link}>
          交通・車依存度で比べる手順
        </Link>
        で別に確認します。候補が住所まで絞れたら
        <Link prefetch={false} href="/guides/disaster-risk-check" style={link}>
          災害リスクの確認手順
        </Link>
        もあわせてください。
      </p>
      <AffiliateSlot topic="moving" />

      <h2 style={h2}>この絞り込みで言えること、言えないこと</h2>

      <h2 style={h2}>反例: 子ども割合が高い街でも、保育の受け皿が追いついていないことがある</h2>
      <p style={p}>
        子ども割合や20代純移動は、同世代の世帯が集まっていることの証拠にはなっても、
        保育園に入れることの証拠にはなりません。人口が増えている街では、保育・学童の定員整備が
        転入の速さに追いつかず、待機が発生する場合があります。候補を絞った後は、
        子ども・子育て支援事業計画の量の見込みと確保方策、実際の待機児童数、学童保育の定員を
        公式資料で確認してください。医療費助成の対象年齢や所得制限も自治体ごとに違うため、
        統計の入口で残した候補同士を、制度の具体で比べ直すことが最終確認です。
      </p>

      <EditorialLog
        title="中規模の街で、子どもが多く若い世代が集まる候補を残す"
        premise="前提: 人口3万〜30万人、子ども割合12%以上、20代の純移動がプラスの自治体を、編集部がこのページの実データ計算で絞りました。"
        steps={[
          `全国${fmtInt(all.length)}市区町村から開始`,
          `人口3万〜30万人で${fmtInt(step1.length)}自治体`,
          `子ども割合12%以上で${fmtInt(step2.length)}自治体`,
          `20代純移動プラスで${fmtInt(step3.length)}自治体`,
        ]}
        finalCandidates={`${examples.map((c) => c.name).join('、')}`}
        checks={["保育の待機児童と入園基準", "医療費助成の対象年齢", "学童保育の定員"]}
      />

      <DecisionTable
        ok={[
          "子ども割合と20代純移動で、同世代の世帯が集まる候補を絞ること",
          "保育施設の密度で、受け皿が薄くないか当たりを付けること",
          "しきい値を動かして、候補数の調整をすること",
        ]}
        ng={[
          "保育施設数の多さから、保育園に入れると決めること(定員と入園基準で決まります)",
          "出生率の高さから、子育て世帯が多い・制度が手厚いと決めること",
          "子育て世代吸引力指数の順位を、そのまま移住先の答えにすること",
        ]}
      />
      <SourceNote>
        人口・子ども人口は総務省統計局「令和7年国勢調査」(確定値)、
        20代の純移動は総務省統計局「住民基本台帳人口移動報告」年齢階級別集計
        (2025年、データが薄い場合は2024年で補完)、保育施設数は統計センター
        SSDSE-市区町村(元データは社会福祉施設等調査、2023年)、
        合計特殊出生率は厚生労働省「人口動態保健所・市区町村別統計」
        (2018〜2022年の5年計)です。待機児童数・医療費助成・学童の定員は
        統計に含まれないため、自治体の公式情報で確認してください。
      </SourceNote>

      <CorrectionBox guideTitle="子育て世帯の移住先をデータで絞る手順" />
      <GuideNav current="/guides/child-rearing-migration" />
    </main>
  );
}
