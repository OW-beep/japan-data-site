import type { Metadata } from "next";
import Link from "next/link";
import { SENSITIVITY } from "@/lib/sensitivityData";
import { BACKTEST } from "@/lib/backtestData";

export const metadata: Metadata = {
  alternates: { canonical: "/methodology" },
  title: "データの出典と算出方法",
  description:
    "全国自治体データランキングが使う統計データの出典・対象年・算出方法と、独自スコア(財政健全度など)の計算方法、データの限界をまとめています。",
};

type Dataset = {
  name: string;
  source: string;
  year: string;
  measures: string;
  limits: string;
};

const DATASETS: Dataset[] = [
  {
    name: "人口・年齢構成・世帯(国勢調査)",
    source: "総務省統計局「国勢調査」(e-Stat)",
    year: "2020年(令和2年)および2025年(令和7年・人口等基本集計の確定値)",
    measures:
      "総人口、15歳未満・65歳以上の人口、世帯数、昼間人口・夜間人口などを市区町村単位で集計した基礎データです。当サイトの人口・高齢化率・子ども割合・人口密度などの土台になっています。",
    limits:
      "5年に1度の調査のため、直近1〜2年の急な人口変動は反映されません。2025年の確定値がそろった項目から順に差し替えており、項目によって基準年が異なります。",
  },
  {
    name: "将来推計人口",
    source: "国立社会保障・人口問題研究所「日本の地域別将来推計人口(令和5(2023)年推計)」",
    year: "2020年を基準に2050年まで5年刻み",
    measures:
      "出生・死亡・移動の前提を置いて将来の市区町村人口を試算した推計値です。総人口のほか、年少・生産年齢・高齢の年齢3区分も収録しています。",
    limits:
      "あくまで前提条件にもとづく試算で、確定した未来ではありません。福島県浜通り地域など、一部地域は複数自治体をまとめた推計になっています。",
  },
  {
    name: "社会・人口統計体系(SSDSE-市区町村)",
    source: "総務省統計局 e-Stat「社会・人口統計体系」市区町村データ(統計表ID: 0000020201)",
    year: "項目ごとに異なる(医師数は2022年の医師・歯科医師・薬剤師統計ベースなど)",
    measures:
      "医師・歯科医師・薬剤師数、病院・診療所数、産業別就業者数、小売店数、飲食店数、図書館数、保育所数、老人ホーム数、歳入・地方税など、多分野の市区町村データを集めた基盤統計です。",
    limits:
      "収録項目ごとに原典の調査年が異なります。医師数などは「勤務地」ベースの集計のため、大学病院や大規模病院のある自治体に数値が集中しやすい性質があります。",
  },
  {
    name: "人口動態調査",
    source: "厚生労働省「人口動態調査」(e-Stat)",
    year: "2023年・2024年(項目により最新年へ差し替え)",
    measures:
      "出生数・死亡数・婚姻件数・離婚件数を市区町村単位で集計したものです。自然増減率や婚姻率・離婚率の算出に使っています。",
    limits:
      "届出ベースの件数で、人口の少ない自治体では年ごとの変動が大きくなります。単年の数値だけで傾向を断定しないよう注意が必要です。",
  },
  {
    name: "住民基本台帳人口移動報告",
    source: "総務省「住民基本台帳人口移動報告」(e-Stat)",
    year: "2025年",
    measures:
      "市区町村間の転入者数・転出者数です。社会増減率(転入超過・転出超過)や、20代の純移動などの算出に使っています。",
    limits:
      "住民票の異動届にもとづくため、実際に引っ越してから届出までの間にずれが生じる場合があります。外国人の移動を含むかどうかは集計区分により異なります。",
  },
  {
    name: "地方財政状況調査",
    source: "総務省「地方財政状況調査」(e-Stat)",
    year: "財政力指数は2022年度決算(3か年平均)、経常収支比率・実質公債費比率などは2022年度決算",
    measures:
      "財政力指数、経常収支比率、実質公債費比率、歳入総額、地方税収など、自治体の財政指標の原典です。",
    limits:
      "決算ベースのため公表までに時間差があります。財政力指数と実質公債費比率は3か年平均で算出される指標で、単年の決算書の数値からは直接再現できません。",
  },
  {
    name: "市町村税課税状況等の調",
    source: "総務省「市町村税課税状況等の調」令和7年度",
    year: "令和7年度課税(令和6年中の所得にもとづく)",
    measures:
      "納税義務者数と課税対象所得から「納税者1人あたり課税対象所得」を算出しています。軽自動車(四輪・乗用・自家用)の台数も同調査によります。",
    limits:
      "課税対象所得は所得控除前の金額で、いわゆる年収(収入)とは異なります。住民税は1月1日の住所地で課税されるため、勤務地ではなく居住地の統計です。政令指定都市は市全体の集計で、区ごとの値はありません。",
  },
  {
    name: "ふるさと納税の受入状況",
    source: "総務省「ふるさと納税に関する現況調査」",
    year: "令和7年度公表分",
    measures: "自治体ごとのふるさと納税受入額と受入件数です。",
    limits:
      "受入額は寄付の総額で、返礼品や事務にかかる経費を差し引いた手取りではありません。自治体名にもとづいて集計しているため、同名自治体の扱いに注意しています。",
  },
  {
    name: "標高データ",
    source: "国土交通省 国土数値情報「標高・傾斜度3次メッシュ(G04-a)」および「行政区域(N03)」を当サイトで集計",
    year: "国土数値情報の公開版にもとづく",
    measures:
      "約1km四方のメッシュごとの標高を自治体単位に集計し、平均標高・最高標高・標高500m以上の土地が占める割合を算出しています。",
    limits:
      "メッシュ単位の近似集計のため、境界付近では誤差が生じます。役場の所在地の標高とは異なる場合があります。",
  },
  {
    name: "不動産価格(取引実勢価格)",
    source: "国土交通省「不動産情報ライブラリ」取引価格情報",
    year: "直近1年分の取引を集計",
    measures:
      "土地とマンションの実際の取引価格を市区町村(政令指定都市は区)単位で平均し、1m²あたり価格を算出しています。",
    limits:
      "取引があった地点のみが対象で、サンプル数には地域差があります。駅前と郊外など、同じ自治体内でも価格帯は大きく異なるため、あくまで自治体全体の平均像です。",
  },
  {
    name: "法人の新設・閉鎖",
    source: "法務省の登記情報をもとに集計した市区町村別の法人新設数・閉鎖数",
    year: "収録期間の累計(市区町村コード単位)",
    measures:
      "市区町村ごとの法人の新設数・閉鎖数と、その差(純増数)です。政令指定都市は区単位のコードで収録されています。",
    limits:
      "登記上の本店所在地ベースの集計で、実際の事業活動の場所とは異なる場合があります。",
  },
  {
    name: "交通事故統計",
    source: "警察庁「交通事故統計情報のオープンデータ」(本票・令和7年)",
    year: "令和7年",
    measures:
      "人身事故件数・死亡事故件数・死者数などを事故発生地の市区町村単位で集計しています。高齢ドライバー関与、自転車・歩行者関与、凍結・積雪路面の内訳も含みます。",
    limits:
      "事故がなかった自治体は0件として扱います。通過交通の多い自治体では、住民の人口あたりに換算すると数値が高く出やすい性質があります。",
  },
  {
    name: "農業産出額",
    source: "農林水産省「市町村別農業産出額(推計)」",
    year: "令和6年",
    measures:
      "米・野菜・果実・花き・畜産など品目別の農業産出額(推計値)を市区町村単位で集計したものです。",
    limits: "都道府県値の按分を含む推計値のため、市区町村の実額とは誤差があります。",
  },
  {
    name: "面積・県庁所在地の標高",
    source: "国土地理院の公表データ",
    year: "公表時点の最新値",
    measures: "市区町村の面積と、都道府県庁所在地の標高です。人口密度や可住地の計算に使っています。",
    limits: "境界の変更や測量の見直しにより、面積は改定される場合があります。",
  },
];

export default function Page() {
  return (
    <main style={wrap}>
      <h1 style={h1}>データの出典と算出方法</h1>

      <p style={p}>
        当サイトは、公的機関が公表する統計データをそのまま並べるのではなく、
        自治体どうしを比べられる形に計算し直し、独自の掛け合わせ分析や
        複合スコアを加えて公開しています。このページでは、使っている
        データの出典と対象年、計算の方法、そしてデータの限界をまとめます。
        各ランキングページの「データについて」欄とあわせてご覧ください。
      </p>

      <h2 style={h2}>使っているデータと、その限界</h2>
      <p style={p}>
        出典はすべて公的機関のオープンデータです。ただし、統計には
        「いつの時点の数字か」「何を数えたものか」という前提があり、
        前提を外すと読み違えます。データセットごとに、前提と限界を
        明記します。
      </p>

      {DATASETS.map((d) => (
        <section key={d.name} style={card}>
          <h3 style={h3}>{d.name}</h3>
          <dl style={dl}>
            <dt style={dt}>出典</dt>
            <dd style={dd}>{d.source}</dd>
            <dt style={dt}>対象年</dt>
            <dd style={dd}>{d.year}</dd>
            <dt style={dt}>測っているもの</dt>
            <dd style={dd}>{d.measures}</dd>
            <dt style={dt}>限界・注意点</dt>
            <dd style={dd}>{d.limits}</dd>
          </dl>
        </section>
      ))}

      <h2 style={h2}>複合スコア(独自指標)の算出方法</h2>
      <p style={p}>
        独自スコアは、公表済みの統計(構成指標ごとに調査年が異なります)を
        標準化して束ねた、<strong>現状の要約と比較のための物差し</strong>です。
        将来の人口や財政を予測するものではなく、公式の判定基準でもありません。
        重みは等しく置いた便宜的な選択で、重みを変えれば順位は動きます
        (感度分析を下に公開しています)。事後確認では、財政・子育ての
        スコア上位自治体はその後の人口減少が相対的に緩やかでしたが、
        単独指標より将来を当てる精度が高いわけではなく、生活基盤のスコアは
        その後の人口変化と結びついていませんでした。気になる自治体は、
        スコアではなく構成指標の内訳で確認してください。
        代表的なものの計算方法は次のとおりです。
      </p>
      <ul style={ul}>
        <li>
          <strong>財政健全度スコア(財政4指標の現状要約)</strong>:
          財政力指数・経常収支比率・自主財源比率(地方税÷歳入総額)・
          実質公債費比率の4指標を、対象自治体全体での平均とばらつきを
          もとに標準化(Zスコア化)し、「財政力指数と自主財源比率はプラス、
          経常収支比率と実質公債費比率はマイナス」として合算しています。
          対象は4指標がそろう人口3,000人以上の自治体です。
        </li>
        <li>
          <strong>高齢者支援体制スコア(高齢化率上位300の中での医療・施設・世帯構成の要約。事後検証は未実施)</strong>:
          人口10万人あたり医師数、高齢者1,000人あたり老人ホーム数(施設数)、
          単独世帯の割合を標準化し、医師数と老人ホーム数はプラス、
          単独世帯の割合はマイナスとして合算しています。対象は高齢化率の
          上位300自治体に限っています。
        </li>
        <li>
          <strong>子育て世代吸引力指数(保育施設・20代移動・婚姻の現状要約)</strong>:
          子ども1,000人あたり保育施設数、20代の純移動率、婚姻率を標準化して合算した
          独自指標です。
        </li>
        <li>
          <strong>生活基盤充実度指数(いまある施設の厚みの要約。その後の人口変化とは結びついていません)</strong>:
          商業集積(小売店などの集まり)、公民館数、空き家率(低いほど
          プラス)を標準化して合算した独自指標です。
        </li>
        <li>
          <strong>ベッドタウン財政力スコア</strong>:
          昼夜間人口比率と財政力指数を掛け合わせ、「昼間は人が減るのに
          財政に余裕がある街」を拾うための独自指標です。
        </li>
        <li>
          <strong>産業の多様性指数</strong>:
          第1次・第2次・第3次産業の就業者比率について、各比率の2乗の
          合計(HHI)を取ったものです。値が高いほど特定産業への集中度が
          高いことを示します。
        </li>
      </ul>
      <p style={p}>
        標準化は「その指標の中で、平均からどれだけ離れているか」を
        そろえる作業で、単位の異なる指標を足し合わせるための便宜的な
        方法です。重みの付け方に唯一の正解はなく、スコアの順位は
        目安として、元の指標とあわせてご覧ください。
      </p>
      <h3 style={h3}>重みと限界(共通)</h3>
      <ul style={ul}>
        <li>
          <strong>重み</strong>: 特記がない限り、構成指標は標準化したうえで
          等しい重み(各指標を1倍)で合算しています。特定の指標を優遇する
          根拠を当サイトが持たないためで、「等重み」は中立の主張ではなく
          便宜的な選択です。
        </li>
        <li>
          <strong>外れ値の影響</strong>: 人口の少ない自治体では率が大きく振れ、
          標準化した値も極端になりやすいため、対象人口の下限や対象範囲の
          限定(各スコアの説明に明記)で緩和しています。それでも小規模自治体の
          順位は、1件の増減で動きやすい点にご注意ください。
        </li>
        <li>
          <strong>年次のずれ</strong>: 構成指標の調査年がそろわない場合があります。
          各データセットの対象年は上の表に明記しており、スコアは「同じ時点の
          写真」ではなく、入手可能な最新値の合成です。
        </li>
        <li>
          <strong>読み方</strong>: スコアの順位は自治体の優劣や公式評価ではありません。
          気になる自治体については、元の指標の値と
          <Link prefetch={false} href="/compare" style={link}>自治体比較ツール</Link>
          で並べた姿をあわせて確認してください。
        </li>
      </ul>

      <h3 style={h3}>感度分析: 重みを変えると順位はどれだけ動くか</h3>
      <p style={p}>
        等しい重みは便宜的な選択なので、「重みの付け方次第で順位が
        どれだけ変わるか」を実データで計算しました。各スコアについて、
        構成指標を1つだけ重み2倍(他は1倍)にして順位を付け直し、
        等重みの順位と比較しています。計算は
        scripts/build_public_data.py で再現でき、結果はその出力です。
      </p>
      {SENSITIVITY.map((r) => (
        <section key={r.key} style={card}>
          <h4 style={{ ...h3, marginTop: 0 }}>
            {r.label}(対象{fmtNum(r.n)}自治体)
          </h4>
          <p style={{ ...p, fontSize: 14 }}>
            等重みの上位10: {r.baseTop10.join("、")}。
            どの指標を2倍にしても上位10に残るのは{r.stableTop10.length}自治体
            ({r.stableTop10.join("、")})です。
          </p>
          <div style={{ overflowX: "auto" }}>
            <table style={sensTable}>
              <thead>
                <tr>
                  <th style={sensTh}>重みを2倍にした指標</th>
                  <th style={sensTh}>上位10の重なり</th>
                  <th style={sensTh}>順位相関</th>
                  <th style={sensTh}>順位変動の中央値</th>
                  <th style={sensTh}>50位超動いた自治体</th>
                  <th style={sensTh}>最も大きく動いた自治体</th>
                </tr>
              </thead>
              <tbody>
                {r.scenarios.map((s) => (
                  <tr key={s.doubled}>
                    <td style={sensTd}>{s.doubled}</td>
                    <td style={sensTd}>{s.top10Overlap}/10</td>
                    <td style={sensTd}>{s.spearman.toFixed(3)}</td>
                    <td style={sensTd}>{s.medianRankMove}位</td>
                    <td style={sensTd}>{fmtNum(s.movedOver50)}自治体</td>
                    <td style={sensTd}>
                      {s.biggestMover.name}({s.biggestMover.from}位→{s.biggestMover.to}位)
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
      <p style={p}>
        読み取れることは3つあります。第一に、順位相関はどのスコアでも
        0.78以上で、大まかな並びは重みを変えても保たれます。第二に、
        それでも上位10は入れ替わります。たとえば子育て世代吸引力指数で
        保育施設数の重みを2倍にすると、上位10のうち5自治体が入れ替わり、
        順位変動の中央値は99位に達します。第三に、生活基盤充実度指数は
        空き家率の重みに敏感で、重みを2倍にすると順位相関は0.780まで
        下がります。つまりスコアの順位は「重みの置き方で動く目安」であり、
        気になる自治体については構成指標そのものを確認してください。
        スコアと構成指標のデータは
        <Link prefetch={false} href="/data" style={link}>
          CSVダウンロード
        </Link>
        で公開しています。
      </p>

      <h3 style={h3}>事後検証: スコア上位の自治体は、その後どうなったか</h3>
      <p style={p}>
        感度分析は「重みを変えると順位が動くか」を見るもので、スコアが現実の
        変化と結びついているかは別の問題です。そこで、スコアの計算に使った
        データ(分母の人口は令和2年・2020年国勢調査、財政指標は2022年度決算、
        保育施設数や婚姻件数などは2023年頃の値)で順位を付け直し、その自治体が
        令和7年・2025年国勢調査までに実際にどうなったかを実測しました。
        結果指標は2020→2025年の総人口増減率、子ども人口(0〜14歳)増減率、
        人口が増えた自治体の割合です。計算は scripts/backtest_scores.py で
        再現でき、表の数値はその出力です。
      </p>
      <p style={p}>
        先に限界を明記します。構成指標の調査年は2020年でそろっておらず、
        2022年度決算や2023年頃の値を含むため、スコアは「2020年時点で
        知り得た情報」だけでは作られていません。2020→2025年の変化の一部は
        構成指標の測定時期と重なります。したがってこれは純粋な予測の検証では
        なく、「スコア上位の自治体はその後どうなったか」の事後確認です。
        また、リポジトリ内に財政力指数の過去年次系列がないため、
        「財政スコア上位の自治体の財政力指数がその後どう変化したか」は
        現時点では検証できず、検証可能な人口・子ども人口の実績に限っています。
      </p>
      {BACKTEST.map((r) => (
        <section key={r.key} style={card}>
          <h4 style={{ ...h3, marginTop: 0 }}>
            {r.label}(対象{fmtNum(r.n)}自治体)
          </h4>
          <div style={{ overflowX: "auto" }}>
            <table style={sensTable}>
              <thead>
                <tr>
                  <th style={sensTh}>スコアの位置</th>
                  <th style={sensTh}>自治体数</th>
                  <th style={sensTh}>人口増減率の中央値(2020→2025年)</th>
                  <th style={sensTh}>子ども人口増減率の中央値</th>
                  <th style={sensTh}>人口が増えた自治体の割合</th>
                </tr>
              </thead>
              <tbody>
                {r.quintiles.map((q) => (
                  <tr key={q.label}>
                    <td style={sensTd}>{q.label}</td>
                    <td style={sensTd}>{fmtNum(q.n)}</td>
                    <td style={sensTd}>{q.popRateMedian.toFixed(2)}%</td>
                    <td style={sensTd}>{q.childRateMedian.toFixed(2)}%</td>
                    <td style={sensTd}>{q.grewShare.toFixed(1)}%</td>
                  </tr>
                ))}
                <tr>
                  <td style={sensTd}>上位100自治体</td>
                  <td style={sensTd}>100</td>
                  <td style={sensTd}>{r.top100.popRateMedian.toFixed(2)}%</td>
                  <td style={sensTd}>{r.top100.childRateMedian.toFixed(2)}%</td>
                  <td style={sensTd}>{r.top100.grewShare.toFixed(1)}%</td>
                </tr>
                <tr>
                  <td style={sensTd}>対象全体</td>
                  <td style={sensTd}>{fmtNum(r.n)}</td>
                  <td style={sensTd}>{r.all.popRateMedian.toFixed(2)}%</td>
                  <td style={sensTd}>{r.all.childRateMedian.toFixed(2)}%</td>
                  <td style={sensTd}>{r.all.grewShare.toFixed(1)}%</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p style={{ ...p, fontSize: 14 }}>
            スコアと人口増減率の順位相関は{r.spearmanPop.toFixed(3)}、子ども人口
            増減率とは{r.spearmanChild.toFixed(3)}です。参考として{r.singleLabel}と
            人口増減率の順位相関は{r.singleSpearmanPop.toFixed(3)}、子ども人口
            増減率とは{r.singleSpearmanChild.toFixed(3)}でした。
          </p>
        </section>
      ))}
      <p style={p}>
        読み取れることは3つあります。第一に、財政健全度スコアと子育て世代
        吸引力指数は、5分位で見る限り単調です。財政健全度スコア上位20%の
        人口増減率の中央値は-1.66%で、相対的に低い側の20%の-10.15%とは
        大きな開きがあり、人口が増えた自治体の割合も26.5%対2.3%でした。
        子育て世代吸引力指数でも上位20%は-1.83%、人口が増えた割合は33.0%で、
        上位100自治体では52.0%が人口増、中央値も+0.16%でした。ただし
        どちらのスコアも、子ども人口は上位グループでも減っています
        (中央値で財政健全度スコア上位20%が-11.57%、子育て世代吸引力指数
        上位20%が-10.97%)。「上位なら子どもが増える」という読み方はできません。
      </p>
      <p style={p}>
        第二に、複合スコアは単独指標より人口変化との結びつきが強いわけでは
        ありません。人口増減率との順位相関は、財政健全度スコア0.632に対して
        財政力指数のみが0.737、子育て世代吸引力指数0.386に対して20代純移動率
        のみが0.476でした。複合化は「財政の姿を多面的に見る」「保育・移動・
        婚姻を束ねて見る」ためのもので、将来の人口を当てる精度を上げる
        仕組みではありません。既存の単独指標ランキング(財政力指数、20代純移動率)
        と複合スコアの違いはここにあります。
      </p>
      <p style={p}>
        第三に、生活基盤充実度指数はその後の人口変化とほぼ結びついていません
        でした。順位相関は人口増減率と-0.057、子ども人口増減率と-0.019で、
        上位100自治体の人口増減率の中央値-7.84%は対象全体の-4.62%より
        低い値です。これは、商業集積や公民館数を人口あたりで数えると、
        人口が減った自治体ほど1人あたりの施設数が大きく見えるためです。
        この指数は「いまある生活基盤の厚み」を測るもので、人口が増える街を
        示すものではありません。順位の読み方をそのように限定して公開します。
      </p>
      <p style={p}>
        出典は総務省統計局「国勢調査」令和2年(2020年)および令和7年(2025年・
        人口等基本集計の確定値)で、政令指定都市の区と東京都特別区部の集計行を
        除く市区町村が対象です。2020年人口が0で増減率を定義できない自治体は
        結果指標の計算から除いています。スコアの対象条件は各ランキングページの
        定義どおり(人口3,000人以上で構成指標がそろう自治体)です。
      </p>

      <h2 style={h2}>掛け合わせ分析の方法</h2>
      <p style={p}>
        分析記事では、2つの指標を自治体ごとに突き合わせ、散布図や
        相関係数で「一緒に動く傾向」を見ています。相関係数は
        -1から+1の値を取り、0に近いほど関係は弱くなります。
        ただし、相関は原因と結果を示すものではありません。
        記事の中では、第三の要因(人口規模など)が両方に効いている
        可能性もあわせて検討し、因果関係は断定しないようにしています。
      </p>

      <h2 style={h2}>更新の進め方</h2>
      <ul style={ul}>
        <li>統計の公表に合わせて、取得用のプログラムでデータを再取得し、数値はすべてデータから再計算します。</li>
        <li>記事とランキングには公開日・更新日を表示し、サイトマップの更新日にも記事の公開日を使っています。</li>
        <li>数値の誤りに気づいた場合は、確認のうえ速やかに修正します。ご指摘は<Link prefetch={false} href="/contact" style={link}>お問い合わせページ</Link>から受け付けています。</li>
      </ul>

      <h2 style={h2}>数字の読み方についての編集方針</h2>
      <p style={p}>
        当サイトの順位は、その指標における「立ち位置を示す物差し」であって、
        自治体の評価や優劣ではありません。指標によって得意・不得意が
        あるのは自然なことで、数値が低い分野は「その街の伸びしろ」と
        して読むようにしています。また、人口の少ない自治体では
        1件の増減で率が大きく振れるため、率のランキングでは
        対象人口の下限を設けるなどの配慮をしています。
        詳しい方針は
        <Link prefetch={false} href="/editorial-policy" style={link}>
          編集方針
        </Link>
        にまとめています。
      </p>

      <p style={{ ...p, marginTop: 32 }}>
        指標ごとの定義と計算式は
        <Link prefetch={false} href="/data/indicators" style={link}>
          指標の定義一覧
        </Link>
        、自治体別データは
        <Link prefetch={false} href="/data" style={link}>
          CSVダウンロード
        </Link>
        、目的別の比べ方は
        <Link prefetch={false} href="/guides" style={link}>
          目的別ガイド
        </Link>
        にまとめています。運営者については、
        <Link prefetch={false} href="/about" style={link}>
          このサイトについて
        </Link>
        をご覧ください。
      </p>
    </main>
  );
}

const fmtNum = (v: number) => v.toLocaleString("ja-JP");
const sensTable: React.CSSProperties = { borderCollapse: "collapse", width: "100%", fontSize: 13, background: "#fff" };
const sensTh: React.CSSProperties = { border: "1px solid #e5e7eb", background: "#f8fafc", padding: "6px 8px", textAlign: "left", whiteSpace: "nowrap" };
const sensTd: React.CSSProperties = { border: "1px solid #e5e7eb", padding: "6px 8px", color: "#374151", whiteSpace: "nowrap" };
const wrap: React.CSSProperties = { maxWidth: 800, margin: "0 auto", padding: "28px 24px", lineHeight: 1.9 };
const h1: React.CSSProperties = { fontSize: 30, fontWeight: 800, marginBottom: 24 };
const h2: React.CSSProperties = { fontSize: 20, fontWeight: 700, marginTop: 32, marginBottom: 8 };
const h3: React.CSSProperties = { fontSize: 16, fontWeight: 700, margin: "0 0 8px" };
const p: React.CSSProperties = { color: "#374151" };
const ul: React.CSSProperties = { color: "#374151", paddingLeft: 22 };
const link: React.CSSProperties = { color: "#2563eb", textDecoration: "underline" };
const card: React.CSSProperties = {
  background: "#fff",
  border: "1px solid #e5e7eb",
  borderRadius: 12,
  padding: "14px 18px",
  marginBottom: 14,
};
const dl: React.CSSProperties = { margin: 0, display: "grid", gridTemplateColumns: "92px 1fr", rowGap: 4, fontSize: 14 };
const dt: React.CSSProperties = { fontWeight: 700, color: "#6b7280" };
const dd: React.CSSProperties = { margin: 0, color: "#374151" };
