import type { Metadata } from "next";
import Link from "next/link";
import {
  wrap, h1, h2, h3, p, ul, link, card, noteBox, tableWrap, table, th, td, GuideNav,
} from "../guides/shared";

export const metadata: Metadata = {
  alternates: { canonical: "/data" },
  title: "自治体データのCSVダウンロード｜人口・財政・医療・独自スコア",
  description:
    "全国1,741市区町村の人口・高齢化率・財政力指数・課税対象所得・平均寿命・出生率と当サイト独自スコアを、出典・対象年・欠測の扱いを明記したCSVで公開しています。",
};

const FILES = [
  {
    file: "municipalities-population.csv",
    title: "人口・年齢構成・世帯",
    contents:
      "人口、0〜14歳人口、65歳以上人口、高齢化率、子ども人口割合、世帯数、単独世帯数と割合、面積、人口密度、昼間・夜間人口と昼夜間人口比率、外国人人口と割合",
    years: "人口・年齢・世帯は2025年国勢調査(確定値)、昼夜間人口と外国人人口は2020年国勢調査",
    missing: "昼夜間人口比率と外国人人口割合は1自治体(旧人口が0のため計算不可)が空欄です。",
  },
  {
    file: "municipalities-finance-income.csv",
    title: "財政・所得",
    contents:
      "財政力指数、経常収支比率、実質公債費比率、歳入に占める地方税の割合、歳入総額、地方税、住民税納税義務者数、納税義務者1人あたり課税対象所得、軽自動車台数",
    years: "財政指標は2022年度決算(財政力指数と実質公債費比率は3か年平均)、所得は令和7年度課税(令和6年中の所得)",
    missing: "財政力指数は23自治体(東京23区など公表対象外)が空欄です。",
  },
  {
    file: "municipalities-health.csv",
    title: "医療・寿命・出生",
    contents:
      "医師・歯科医師・薬剤師数と人口10万人あたり換算、病院数、診療所数、老人ホーム数と高齢者1,000人あたり換算、平均寿命(男女別)、合計特殊出生率、出生数、死亡数",
    years: "医師等は2022年、病院・診療所は2023年、老人ホームは2023年度、平均寿命は令和2年市区町村別生命表、出生率は2018〜2022年の5年計、出生数・死亡数は2023年。人口あたり換算の分母は2025年人口です",
    missing:
      "平均寿命は9町村(厚生労働省の対象外)、合計特殊出生率は58自治体が空欄です。",
  },
  {
    file: "municipalities-composite-scores.csv",
    title: "独自スコア(財政健全度・高齢者支援体制・子育て世代吸引力・生活基盤充実度)",
    contents:
      "当サイト独自の複合スコア4種の値と順位、対象自治体数。計算式は指標定義一覧と算出方法ページに明記しています",
    years: "構成指標の年次は指標ごとに異なります(定義一覧を参照)",
    missing:
      "対象条件を満たさない自治体は空欄です。子育て世代吸引力は2020年人口3,000人以上の1,575自治体、財政健全度はその1,575自治体から財政力指数が収録されていない東京23区を除いた1,552自治体、高齢者支援体制は高齢化率上位300、生活基盤充実度は構成指標がそろう1,058自治体が対象です。",
  },
];

export default function Page() {
  return (
    <main style={wrap}>
      <h1 style={h1}>自治体データのCSVダウンロード</h1>
      <p style={p}>
        当サイトのランキングや分析記事の土台になっている自治体別データを、
        表計算ソフトやプログラムでそのまま使えるCSV形式で公開しています。
        「ランキングで見たあの数字を、自分の条件で並べ替えたい」
        「候補の街だけを抜き出して比べたい」というときに使ってください。
      </p>
      <p style={p}>
        収録は全国<strong>1,741市区町村</strong>です。政令指定都市は市全体の1行で、
        区ごとの行はありません(区は独立した自治体ではないため)。
        東京23区はそれぞれ1行です。東京都特別区部の合計行は含みません。
      </p>

      <h2 style={h2}>ダウンロード</h2>
      {FILES.map((f) => (
        <section key={f.file} style={card}>
          <h3 style={{ ...h3, marginTop: 0 }}>{f.title}</h3>
          <p style={p}>
            <a href={`/data/${f.file}`} download style={{ ...link, fontWeight: 700 }}>
              {f.file} をダウンロード
            </a>
            (1,741行+見出し行、UTF-8 BOM付き)
          </p>
          <dl style={{ margin: 0, display: "grid", gridTemplateColumns: "88px 1fr", rowGap: 4, fontSize: 14 }}>
            <dt style={{ fontWeight: 700, color: "#6b7280" }}>収録項目</dt>
            <dd style={{ margin: 0, color: "#374151" }}>{f.contents}</dd>
            <dt style={{ fontWeight: 700, color: "#6b7280" }}>対象年</dt>
            <dd style={{ margin: 0, color: "#374151" }}>{f.years}</dd>
            <dt style={{ fontWeight: 700, color: "#6b7280" }}>欠測</dt>
            <dd style={{ margin: 0, color: "#374151" }}>{f.missing}</dd>
          </dl>
        </section>
      ))}

      <h2 style={h2}>出典</h2>
      <div style={tableWrap}>
        <table style={table}>
          <thead>
            <tr>
              <th style={th}>項目</th>
              <th style={th}>出典</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["人口・年齢構成・世帯・昼夜間人口", "総務省統計局「国勢調査」(e-Stat)"],
              ["医師・歯科医師・薬剤師数、老人ホーム数、保育施設数など", "e-Stat「社会・人口統計体系」市区町村データ(統計表ID: 0000020201ほか)"],
              ["財政力指数・経常収支比率・実質公債費比率・歳入・地方税", "総務省「地方財政状況調査」(e-Stat)"],
              ["課税対象所得・納税義務者数・軽自動車台数", "総務省「市町村税課税状況等の調」令和7年度"],
              ["平均寿命", "厚生労働省「令和2年市区町村別生命表」"],
              ["合計特殊出生率", "厚生労働省「人口動態保健所・市区町村別統計」(2018〜2022年5年計)"],
              ["病院数・診療所数", "厚生労働省「医療施設調査」"],
              ["面積", "国土地理院「全国都道府県市区町村別面積調」"],
            ].map(([a, b]) => (
              <tr key={a}>
                <td style={td}>{a}</td>
                <td style={{ ...td, whiteSpace: "normal" }}>{b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p style={p}>
        データセットごとの前提と限界は
        <Link prefetch={false} href="/methodology" style={link}>
          データの出典と算出方法
        </Link>
        に、各指標の定義と計算式は
        <Link prefetch={false} href="/data/indicators" style={link}>
          指標の定義一覧
        </Link>
        にまとめています。CSVの列名には対象年を含めているので、
        年の違う数字を同じ時点のものとして比べないようご注意ください。
      </p>

      <h2 style={h2}>欠測の扱い</h2>
      <ul style={ul}>
        <li>値がない自治体は<strong>空欄</strong>にしています。0で埋めていません(「0件」と「データなし」は意味が違うためです)。</li>
        <li>独自スコアは、対象条件を満たさない自治体が空欄です。順位の母数は「対象自治体数」列に明記しています。</li>
        <li>率や割合は小数第1位(外国人人口割合は第2位、財政力指数は第2位)まで収録しています。順位付けを厳密に再現したい場合は、元の実数列から計算し直してください。</li>
      </ul>

      <h2 style={h2}>利用条件</h2>
      <ul style={ul}>
        <li>
          元データは公的機関のオープンデータです。当サイトが計算した列
          (高齢化率、人口あたり換算、独自スコアなど)も含め、
          <strong>出典として「全国自治体データランキング」と各統計の出典名を明記</strong>すれば、
          個人・法人を問わず、商用利用を含めて自由に使えます。
        </li>
        <li>出典を明記せずに自己の作成物として再配布することはしないでください(利用規約第3条)。</li>
        <li>
          独自スコアは当サイトの計算による目安で、自治体の公式評価ではありません。
          スコアだけを切り取って自治体の優劣として提示する使い方はしないでください。
        </li>
        <li>数値の正確性は期していますが、完全性は保証しません。重要な判断では一次情報(各省庁・自治体の公式発表)も確認してください。</li>
      </ul>

      <div style={noteBox}>
        <strong>使い方の例:</strong>
        移住先の候補を絞るなら、人口CSVで「人口3万〜30万人・子ども人口割合12%以上」、
        財政CSVで「財政力指数0.6以上」のように条件を重ねると、候補が数十自治体まで絞れます。
        手順は
        <Link prefetch={false} href="/guides/child-rearing-migration" style={link}>
          子育て世帯の移住先をデータで絞る手順
        </Link>
        で実データを使って示しています。
      </div>

      <GuideNav current="/data" />
    </main>
  );
}
