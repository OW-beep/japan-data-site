import Link from "next/link";
import ArticleDataNote from "@/lib/ArticleDataNote";

import ArticleLayout from "@/components/ArticleLayout";
import JsonLd from "@/components/JsonLd";
import CompareCTA from "@/components/CompareCTA";
import DataYearBadge from "@/components/DataYearBadge";

const PATH = "/articles/fund-per-capita-analysis";

// 総務省「基金の積立状況等の一覧化(令和6年度)」財政調整基金・令和6年度末残高 ÷ 令和7年国勢調査人口
const TOP10 = [
  { rank: 1, name: "双葉町", pref: "福島県", percap: 20777251, fund: 4384, pop: 211, fiscal: 0.69, code: "07546" },
  { rank: 2, name: "青ヶ島村", pref: "東京都", percap: 7130952, fund: 1198, pop: 168, fiscal: 0.16, code: "13402" },
  { rank: 3, name: "大熊町", pref: "福島県", percap: 6302022, fund: 9661, pop: 1533, fiscal: 1.46, code: "07545" },
  { rank: 4, name: "上北山村", pref: "奈良県", percap: 4160000, fund: 1560, pop: 375, fiscal: 0.12, code: "29451" },
  { rank: 5, name: "御蔵島村", pref: "東京都", percap: 3904762, fund: 1148, pop: 294, fiscal: 0.11, code: "13382" },
  { rank: 6, name: "葛尾村", pref: "福島県", percap: 3887560, fund: 1625, pop: 418, fiscal: 0.17, code: "07548" },
  { rank: 7, name: "泊村", pref: "北海道", percap: 3312373, fund: 4899, pop: 1479, fiscal: 1.49, code: "01403" },
  { rank: 8, name: "利島村", pref: "東京都", percap: 3141447, fund: 955, pop: 304, fiscal: 0.13, code: "13362" },
  { rank: 9, name: "飯舘村", pref: "福島県", percap: 2841833, fund: 3845, pop: 1353, fiscal: 0.27, code: "07564" },
  { rank: 10, name: "野迫川村", pref: "奈良県", percap: 2591696, fund: 749, pop: 289, fiscal: 0.13, code: "29447" },
];
const AVG_WEIGHTED = 53778; // 基金合計 ÷ 人口合計
const MEDIAN = 96591; // 自治体ごとの1人あたり金額の中央値

// 人口規模別の「1人あたり財政調整基金」の中央値(万円)
const TIERS = [
  { label: "1,000人未満", n: 45, median: 117.0 },
  { label: "1,000〜5,000人", n: 275, median: 36.9 },
  { label: "5,000〜1万人", n: 245, median: 16.7 },
  { label: "1万〜5万人", n: 673, median: 8.7 },
  { label: "5万〜10万人", n: 226, median: 5.1 },
  { label: "10万〜50万人", n: 243, median: 3.4 },
  { label: "50万人以上", n: 34, median: 2.3 },
];

// 財政力指数の四分位別の「1人あたり財政調整基金」の中央値
const FISCAL_Q = [
  { label: "最も弱い層(0.06〜0.27)", median: 311973 },
  { label: "2番目の層(0.27〜0.44)", median: 119009 },
  { label: "3番目の層(0.44〜0.67)", median: 65061 },
  { label: "最も強い層(0.67〜2.02)", median: 42722 },
];

// 政令指定都市の例(1人あたりが小さい順に抜粋+大阪市)
const BIG_CITIES = [
  { name: "川崎市", pref: "神奈川県", percap: 3759, fund: 5862, pop: 1559571, fiscal: 1.02, code: "14130" },
  { name: "新潟市", pref: "新潟県", percap: 6622, fund: 5027, pop: 759139, fiscal: 0.66, code: "15100" },
  { name: "名古屋市", pref: "愛知県", percap: 6862, fund: 16093, pop: 2345186, fiscal: 0.98, code: "23100" },
  { name: "横浜市", pref: "神奈川県", percap: 12349, fund: 46319, pop: 3750952, fiscal: 0.95, code: "14100" },
  { name: "大阪市", pref: "大阪府", percap: 102286, fund: 286949, pop: 2805371, fiscal: 0.92, code: "27100" },
];

export const metadata = {
  alternates: { canonical: PATH },
  title: "自治体の貯金1人あたり日本一は双葉町2,078万円｜財政調整基金と財政力は逆向きだった",
  description:
    "財政調整基金(自治体の貯金)を2025年国勢調査の人口で割ると、1位は人口211人の双葉町で1人あたり2,078万円、2位は人口168人の青ヶ島村で713万円、全国平均は5.4万円でした。ところが上位は財政力の弱い自治体が多く（大熊町・泊村のように財政力の強い例外もあります）、財政力指数との関係は「強い街ほど貯金が多い」の逆。全1,741市区町村の掛け合わせ分析で、貯金の多さを決めるものが見えてきます。",
};

function TierChart() {
  const max = 120;
  const barX = 150;
  const barMaxW = 380;
  return (
    <svg
      viewBox="0 0 640 300"
      style={{ width: "100%", height: "auto", display: "block" }}
      role="img"
      aria-label="人口規模別の1人あたり財政調整基金(中央値)の棒グラフ。人口1,000人未満は117.0万円、50万人以上は2.3万円"
    >
      <text x={320} y={24} textAnchor="middle" fontSize={15} fontWeight={700} fill="#111827">
        人口規模別:1人あたり貯金の中央値(万円)
      </text>
      {TIERS.map((r, i) => {
        const y = 44 + i * 36;
        const w = Math.max(4, (r.median / max) * barMaxW);
        return (
          <g key={r.label}>
            <text x={barX - 10} y={y + 16} textAnchor="end" fontSize={13} fontWeight={600} fill="#111827">
              {r.label}
            </text>
            <rect x={barX} y={y} width={w} height={22} rx={4} fill={i === 0 ? "#047857" : i === TIERS.length - 1 ? "#94a3b8" : "#34d399"} />
            <text x={barX + w + 10} y={y + 16} fontSize={13} fontWeight={700} fill="#111827">
              {r.median.toFixed(1)}万円
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function Page() {
  const faq = [
    {
      q: "財政調整基金とは何ですか？",
      a: "自治体が災害や税収の落ち込みに備えて積み立てる、使い道をあらかじめ決めていない貯金です。自治体の基金にはこのほか、借金の返済に備える減債基金や、施設整備など目的が決まった特定目的基金があります。市区町村の基金全体は約18.2兆円で、そのうち財政調整基金は約6.6兆円です(令和6年度末)。",
    },
    {
      q: "貯金が1人あたりで一番多い自治体はどこですか？",
      a: "福島県の双葉町で、1人あたり20,777,251円です(総務省「基金の積立状況等の一覧化(令和6年度)」の財政調整基金残高約44億円を、令和7年国勢調査人口211人で割った当サイトの算出)。双葉町は2020年国勢調査では人口0で、帰還の途上にあるため分母が極端に小さい自治体です。2位は東京都の青ヶ島村で7,130,952円。ただし青ヶ島村の基金総額は約12億円で、全1,741団体の中では1,277位と大きくありません。人口が168人と全国の市区町村で最も少ないため、1人あたりに換算すると突出します。",
    },
    {
      q: "貯金が多い自治体は、財政が豊かなのですか？",
      a: "むしろ逆の傾向があります。財政力指数が最も弱い層の自治体では、1人あたり貯金の中央値が約31.2万円だったのに対し、最も強い層では約4.3万円でした。自前の税収が細い自治体ほど、地方交付税などを積み立てて将来に備える必要があり、人口も小さいため1人あたりが大きくなります。例外は原子力発電所の立地自治体で、財政力指数と貯金の両方が高い自治体が並びます。",
    },
    {
      q: "自分の街の貯金はどうやって調べられますか？",
      a: "総務省「基金の積立状況等の一覧化」で自治体ごとの財政調整基金残高が公表されています。人口(国勢調査)で割れば1人あたりの金額が分かります。あわせて、各自治体の財政の強さは当サイトの自治体ページや財政健全度ランキングで確認できます。貯金の額は、財政力や人口規模とセットで見ることが大切です。",
    },
  ];

  return (
    <ArticleLayout
      title="自治体の貯金1人あたり日本一は双葉町2,078万円｜財政調整基金と財政力は逆向きだった"
      summary="財政調整基金(自治体の貯金)を2025年国勢調査の人口で割ると、1位は人口211人の福島県・双葉町で1人あたり20,777,251円、2位は人口168人の東京都・青ヶ島村で7,130,952円、全国平均(加重)は53,778円でした。決めていたのは自治体の豊かさではなく人口規模で、対数同士の相関は−0.82。さらに財政力指数とは逆方向の関係があり、財政力が最も弱い層の中央値(約31.2万円)は最も強い層(約4.3万円)の約7.3倍でした。貯金の多さは「豊かさ」ではなく「小ささと備え」の表れです。"
      heroLabel="1人あたり貯金(最高と全国平均の差)"
      heroValue="約386倍"
      rankingLink="/ranking/fiscal-health-composite"
      path={PATH}
      tags={["finance", "population"]}
      publishedAt="2026-12-02"
      dataNote="基金残高は総務省「基金の積立状況等の一覧化(令和6年度)」の財政調整基金・令和6年度末残高(市区町村分、2026年12月17日に原表を再取得して全1,741市区町村分を確認)。人口は令和7年国勢調査。1人あたり金額・中央値・相関は残高÷人口をもとに当サイトが算出(対象は全1,741市区町村)。財政力指数は当サイト収録値(地方財政状況調査に基づく)。ふるさと納税の受入額は総務省「ふるさと納税に関する現況調査(令和7年度)」。"
      top3={[
        { rank: 1, name: "1人あたり貯金が最も多い自治体 双葉町(福島県)", value: "20,777,251円" },
        { rank: 2, name: "2位 青ヶ島村(東京都)", value: "7,130,952円" },
        { rank: 3, name: "全国平均(基金合計÷人口合計)", value: "53,778円" },
      ]}
    >
      <ArticleDataNote slug="fund-per-capita-analysis" />
      <DataYearBadge
        dataYear="基金残高は令和6年度末(2025年3月末)、人口は令和7年国勢調査"
        source="総務省「基金の積立状況等の一覧化(令和6年度)」"
        fetchedAt="2026-12-17"
        revisedAt="2026-12-17"
      />
      <div style={box}>
        <h2>結論:貯金の多さを決めるのは「豊かさ」ではなく「人口の小ささ」</h2>
        <p>
          自治体には、災害や税収の落ち込みに備える
          <strong>財政調整基金</strong>という貯金があります。
          令和6年度末の残高を令和7年国勢調査の人口で割り、
          1人あたりに換算して全1,741市区町村を比べると、
          1位は福島県<strong>双葉町</strong>で
          <strong>20,777,251円</strong>、2位は東京都<strong>青ヶ島村</strong>で
          7,130,952円。全国平均(基金合計÷人口合計)は
          53,778円で、1位との差は<strong>約386倍</strong>ありました。
          双葉町は2020年国勢調査では人口0で、2025年は211人。
          帰還の途上にある自治体であり、この1位は「豊かさ」ではなく
          分母の小ささと復興財源の積み上がりを映しています
          (経緯は末尾の訂正説明を参照)。
        </p>
        <p>
          ただし、この順位を「豊かな自治体ランキング」と読むと
          実態を取り違えます。上位の顔ぶれは人口数百人規模の
          村ばかりで、財政力指数は軒並み低い自治体です。
          本記事では基金残高に、人口規模・財政力指数・
          ふるさと納税の受入額を掛け合わせ、
          「貯金が多い」とはどういう状態なのかを確かめます。
        </p>
        <TierChart />
        <p>
          人口規模別に中央値を見ると、人口1,000人未満の自治体は
          117.0万円、50万人以上の自治体は2.3万円と、
          <strong>約50倍</strong>の開きがあります。1人あたり貯金は、
          まず人口という分母の大きさで決まってしまう数字なのです。
        </p>
      </div>

      <div style={box}>
        <h2>ランキング:1人あたり貯金TOP10</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={thR}>順位</th>
                <th style={{ ...th, textAlign: "left" }}>自治体</th>
                <th style={thR}>1人あたり</th>
                <th style={thR}>基金残高</th>
                <th style={thR}>人口(2025年)</th>
                <th style={thR}>財政力指数</th>
              </tr>
            </thead>
            <tbody>
              {TOP10.map((d) => (
                <tr key={d.code}>
                  <td style={tdR}>{d.rank}位</td>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>
                    <Link prefetch={false} href={`/city/${d.code}`} style={link}>
                      {d.name}
                    </Link>
                    <span style={{ color: "#6b7280", fontWeight: 400 }}>({d.pref})</span>
                  </td>
                  <td style={tdR}>{d.percap.toLocaleString()}円</td>
                  <td style={tdR}>約{(d.fund / 100).toFixed(1)}億円</td>
                  <td style={tdR}>{d.pop.toLocaleString()}人</td>
                  <td style={tdR}>{d.fiscal.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          上位10団体のうち9団体が人口1,500人未満で、
          福島県の自治体(双葉町・大熊町・葛尾村・飯舘村)、
          東京都の島しょ部の村(青ヶ島村・御蔵島村・利島村)、
          奈良県の山村(上北山村・野迫川村)が並びます。
          全国の中央値は96,591円で、加重平均(53,778円)より
          高い。これは、大都市が1人あたり金額を押し下げ、
          「平均の自治体」と「平均の住民」が違う場所にいるためです。
        </p>
      </div>

      <div style={box}>
        <h2>人口規模との相関は−0.82。青ヶ島村の総額は1,277位</h2>
        <p>
          1人あたり貯金(対数)と人口(対数)の相関は
          <strong>−0.82</strong>と非常に強く、人口が小さいほど
          1人あたりが大きくなる関係は、ほぼ全自治体に貫かれています。
          人口1万人未満の自治体の中央値は288,442円、
          10万人以上の自治体は32,705円で、約8.8倍の差です。
        </p>
        <p>
          2位の
          <Link prefetch={false} href="/city/13402" style={link}>
            青ヶ島村
          </Link>
          で確かめると、基金の総額は約12億円で、
          全1,741団体の中では<strong>1,277位</strong>。
          絶対額としては目立つ規模ではありません。
          人口が168人と全国の市区町村で最も少ないため、
          1人あたりに直すと713万円になるのです。
          逆に言えば、小さな自治体にとって数億円〜十数億円の
          基金は、災害や施設の更新に備えるうえで
          「住民1人あたり数百万円の備え」として機能します。
          分母が小さいことは、それ自体が財政運営の条件なのです。
        </p>
        <p>
          人口増減との関係も同じ方向です。2020→2025年に
          人口が減った自治体ほど1人あたり貯金が大きい傾向
          (相関−0.41)があり、高齢化率との相関は+0.53でした。
          ただし上北山村(高齢化率48.3%)のような山村と、
          青ヶ島村(同22.6%)のような島しょ部では顔つきが違い、
          「小さな自治体」という共通項の内側にも複数の型があります。
        </p>
      </div>

      <div style={box}>
        <h2>財政力とは逆方向。弱い層ほど貯金が多い</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>財政力指数の層</th>
                <th style={thR}>1人あたり貯金の中央値</th>
              </tr>
            </thead>
            <tbody>
              {FISCAL_Q.map((d) => (
                <tr key={d.label}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>{d.label}</td>
                  <td style={tdR}>{d.median.toLocaleString()}円</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          直感に反して、財政力指数と1人あたり貯金は
          <strong>逆方向</strong>の関係にあります(対数との相関−0.56)。
          財政力が最も弱い層の中央値は約31.2万円で、
          最も強い層の約4.3万円の<strong>約7.3倍</strong>。
          TOP20に限っても、20団体中14団体は財政力指数が
          0.3未満でした。自前の税収が細い自治体ほど、
          地方交付税などの収入を積み立てて将来の支出に備える
          必要があり、人口の小ささも重なって、
          1人あたりの備えが厚くなる構造です。
        </p>
        <p>
          例外はっきりしているのが、原子力発電所の立地自治体です。
          3位の
          <Link prefetch={false} href="/city/07545" style={link}>
            大熊町
          </Link>
          (財政力指数1.46)、7位の
          <Link prefetch={false} href="/city/01403" style={link}>
            泊村
          </Link>
          (同1.49)、16位の新潟県刈羽村(同1.36)、
          18位の宮城県女川町(同0.97)は、
          発電所からの税収で財政力が押し上げられ、
          基金も厚いという、両方が高いグループを作っています。
          財政力と貯金の関係を一枚で見たい場合は
          <Link prefetch={false} href="/ranking/fiscal-health-composite" style={link}>
            財政健全度ランキング
          </Link>
          もあわせてご覧ください。
        </p>
      </div>

      <div style={box}>
        <h2>上位の顔ぶれ:復興の自治体、島の村、山の村</h2>
        <p>
          福島県からは双葉町(1位)・大熊町(3位)のほか、葛尾村(6位)、
          飯舘村(9位)、富岡町(14位)、浪江町(30位)、
          楢葉町(31位)と、原発事故で避難指示が出た自治体が
          上位に並びます。復興関連の財源が基金に積み上がる一方、
          国勢調査の人口は帰還の途上でまだ少なく、
          1人あたりが大きくなっています。貯金の多さは
          そのまま「余裕」を意味せず、復興という
          大きな支出を抱えた自治体の備えと読むべき数字です。
        </p>
        <p>
          一方、ふるさと納税の受入額とは関係が弱いことも
          分かりました。1人あたり受入額と1人あたり貯金の
          相関は+0.30にとどまり、ふるさと納税の受入額が
          全国有数の北海道
          <Link prefetch={false} href="/articles/furusato-nozei-analysis" style={link}>
            白糠町
          </Link>
          でも、1人あたり貯金は98,894円と中央値並みでした。
          寄付は返礼品の調達や地域の事業に使われるもので、
          集まることと貯まることは別の話です。
        </p>
      </div>

      <div style={box}>
        <h2>大都市の貯金:川崎市は3,759円、大阪市は総額2,869億円</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={tbl}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>政令指定都市(抜粋)</th>
                <th style={thR}>1人あたり</th>
                <th style={thR}>基金残高</th>
                <th style={thR}>人口(2025年)</th>
                <th style={thR}>財政力指数</th>
              </tr>
            </thead>
            <tbody>
              {BIG_CITIES.map((d) => (
                <tr key={d.code}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>
                    <Link prefetch={false} href={`/city/${d.code}`} style={link}>
                      {d.name}
                    </Link>
                    <span style={{ color: "#6b7280", fontWeight: 400 }}>({d.pref})</span>
                  </td>
                  <td style={tdR}>{d.percap.toLocaleString()}円</td>
                  <td style={tdR}>約{(d.fund / 100).toFixed(1)}億円</td>
                  <td style={tdR}>{d.pop.toLocaleString()}人</td>
                  <td style={tdR}>{d.fiscal.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          1人あたりが最も小さいのは
          <Link prefetch={false} href="/city/14130" style={link}>
            川崎市
          </Link>
          の3,759円でした。ただし基金の総額は約59億円あり、
          財政力指数も1.02と高い。税収の基盤が厚い大都市は、
          毎年の収入で支出をまかなう力が強く、
          1人あたりの備えは小さくなります。
          例外は
          <Link prefetch={false} href="/city/27100" style={link}>
            大阪市
          </Link>
          で、基金総額は約2,869億円と全国の市区町村で最大、
          1人あたりでも102,286円と政令市では突出しています。
          大都市の中でも、積み立ての姿勢には差があることが
          分かります。
        </p>
      </div>

      <div style={box}>
        <h2>読み解き:「貯金が多い街」をどう読むか</h2>
        <ul>
          <li>
            <strong>1人あたり貯金は「豊かさ」の指標ではない:</strong>
            支配的なのは人口規模(−0.82)と財政力との逆関係(−0.56)です。
            多い自治体は「小さくて、自前の税収が細く、
            その分しっかり備えている」自治体と読むのが実態に近い
            見方です
          </li>
          <li>
            <strong>総額と1人あたりは両方見る:</strong>
            青ヶ島村は1人あたり2位でも総額は1,277位、
            大阪市は総額1位でも1人あたりは約10万円。
            片方だけでは自治体の姿は分かりません
          </li>
          <li>
            <strong>自分の街の備えは「財政力とセット」で:</strong>
            移住先やふるさと納税の寄付先を考えるときは、
            貯金の額だけでなく財政力指数や人口の推移と
            あわせて見ることで、その街の財政の持続可能性が
            立体的に見えてきます。当サイトの
            <Link prefetch={false} href="/articles/finance-population-cross-analysis" style={link}>
              財政力と人口増減の掛け合わせ分析
            </Link>
            も参考になります
          </li>
        </ul>
        <p>
          なお、財政調整基金は年度ごとに積み立てと取り崩しが
          行われるため、この記事の順位は令和6年度末
          (2025年3月末)時点のものです。災害対応などで
          大きく取り崩されれば、翌年度には順位が変わります。
        </p>
      </div>

      <div style={box}>
        <h2>自治体の貯金、1人あたり日本一は双葉町2,078万円の方法と、結果の受け取り方</h2>
        <p>
          基金残高は総務省「基金の積立状況等の一覧化(令和6年度)」
          の市区町村分から、財政調整基金の令和6年度末残高
          (百万円単位の公表値)を用いました。減債基金や
          特定目的基金は含みません。人口は令和7年国勢調査の
          総人口で、基金残高の時点(2025年3月末)と
          国勢調査の時点(2025年10月)にはずれがあります。
          政令指定都市は市全体で1団体として扱い、
          東京23区は各区を1団体として数えています。
          対象は全1,741市区町村です。原表には一部事務組合・広域連合の行も含まれますが、市区町村分だけを抽出しています。
          相関は順位の傾向を示すもので、個別自治体の
          積み立ての理由をすべて説明するものではありません。
          基金の多い・少ないは財政運営の評価ではなく、
          人口規模や収入構造を映す「立ち位置」として
          読んでください。
        </p>
        <CompareCTA />
      </div>

      <div style={box}>
        <h2>訂正:対象外だった1団体は双葉町でした(2026年12月17日)</h2>
        <p>
          この記事の初版は対象を1,740団体とし、1位を青ヶ島村としていました。
          対象外の1団体を特定するため、2026年12月17日に総務省
          <a href="https://www.soumu.go.jp/iken/kikinzandaka.html" target="_blank" rel="noopener noreferrer" style={link}>「基金残高等一覧」</a>
          から令和6年度・市区町村分の原表
          (「基金の積立状況等の一覧化(令和6年度)」)を再取得して照合したところ、
          原表には全1,741市区町村の財政調整基金残高がそろっており、
          基金側の欠測はありませんでした。対象外だったのは福島県
          <Link prefetch={false} href="/city/07546" style={link}>双葉町</Link>
          で、理由は人口側です。双葉町は2020年国勢調査では人口0
          (全市区町村で唯一)であり、人口データの結合で落ちていました。
          2025年国勢調査の人口は211人、財政調整基金残高は約44億円で、
          1人あたりは20,777,251円と、青ヶ島村を上回って1位になります。
        </p>
        <p>
          このため本記事は、双葉町を含む全1,741市区町村で再計算し、
          順位・中央値・加重平均・人口規模別の内訳(1,000人未満は45団体)・
          財政力の層別中央値などを訂正しました。人口規模との相関(−0.82)や
          財政力との逆関係といった結論の方向は変わりません。
          双葉町の1位は、帰還の途上で人口が極端に少ないことと、
          復興関連の財源が基金に積み上がっていることの両方を映した数字で、
          「貯金が多い=豊か」という読み方が成り立たないことを、
          むしろ最も強く示す事例です。次回以降の基金データ更新では、
          原表を保存し、母数の内訳を名指しで確認できるようにします。
        </p>
        <p>
          判断してよいのは「1人あたり貯金は人口規模でほぼ決まり、豊かさの順位ではない」ことまでで、貯金が多い自治体を財政が強いと判断することはできません。次の一手は、候補自治体の決算カードで財政調整基金・減債基金・特定目的基金の合計と地方債残高を並べて見ることです。
        </p>
      </div>

      <div style={box}>
        <h2>よくある質問：自治体の貯金、1人あたり日本一は双葉町2,078万円</h2>
        {faq.map((f) => (
          <p key={f.q}>
            <strong>Q. {f.q}</strong>
            <br />
            A. {f.a}
          </p>
        ))}
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />
    </ArticleLayout>
  );
}

const box: React.CSSProperties = { background: "#fff", padding: 16, borderRadius: 12, border: "1px solid #e5e7eb", marginBottom: 20, lineHeight: 1.9 };
const tbl: React.CSSProperties = { width: "100%", borderCollapse: "collapse", fontSize: 14 };
const th: React.CSSProperties = { padding: "8px 10px", borderBottom: "2px solid #e5e7eb", textAlign: "center", whiteSpace: "nowrap" };
const thR: React.CSSProperties = { ...th, textAlign: "right" };
const td: React.CSSProperties = { padding: "8px 10px", borderBottom: "1px solid #f3f4f6", textAlign: "center" };
const tdR: React.CSSProperties = { ...td, textAlign: "right", fontVariantNumeric: "tabular-nums" };
const link: React.CSSProperties = { color: "#2563eb", textDecoration: "underline" };
