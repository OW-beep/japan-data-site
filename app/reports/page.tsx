import type { Metadata } from "next";
import { Fragment } from "react";
import Link from "next/link";
import DataYearBadge from "@/components/DataYearBadge";

export const metadata: Metadata = {
  alternates: { canonical: "/reports" },
  // 2026-12-18: 現時点では販売ページとせず、提供の案内と問い合わせ導線のみ。
  // 検索の入口は記事・ランキングに集約するため noindex,follow のまま。
  robots: { index: false, follow: true },
  title: "自治体調査レポート｜収録内容と無料サンプル5件",
  description:
    "1自治体を財政・人口・産業・医療・住宅までまとめた17ページ前後のPDFレポートの収録内容、出典、データ年次、利用範囲を明記し、サンプル5件を無料公開中です。",
};

const SAMPLES_MATRIX = [
  ["泊村(北海道)", "人口1,479人の村", "2位", "財政力指数1.49、歳入1人あたり約319万円。「豊かさと縮小の同居」を診断", "財政担当・自治体職員"],
  ["夕張市(北海道)", "人口5,610人、財政の立て直しに挑む市", "1,717位", "課題の大きさを正確に測り、再生に向けた論点を整理", "自治体関係者・メディア・研究者"],
  ["横浜市(神奈川)", "人口375万人、日本最大の市", "515位", "大都市にも順位と診断。子育て世代吸引力は全1,740自治体中171位", "政令市の職員・進出企業"],
  ["つくば市(茨城)", "人口26.9万人、急成長都市", "117位", "人口+11.2%。勢いのあるまちの「成長の先」まで診断", "成長自治体の職員・立地検討企業"],
  ["青ヶ島村(東京)", "人口168人、日本最小の村", "1,281位", "医師は1人でも、子育て世代吸引力は全1,740自治体中72位という意外性", "小規模自治体・数字好きの方"],
];

// サンプル5件の2025年国勢調査基準の再計算値(v52)。
// 人口・子ども人口・高齢者人口は総務省統計局「令和7年国勢調査
// 人口等基本集計」(data/population-2025.json)、増減率は2020年
// 国勢調査人口(data/cities.json)との比較で、実データから再計算した。
// PDFサンプル本体と財政健全度・子育て世代吸引力の順位は、複合スコアが
// 2020年人口を分母・起点に全自治体で計算されているため2020年基準のまま
// (5件だけ差し替えると順位の母数と比較基準が崩れる)。
const SAMPLES_2025 = [
  ["泊村(北海道)", "1,479人", "-5.7%", "37.8%", "7.4%"],
  ["夕張市(北海道)", "5,610人", "-23.5%", "53.8%", "4.6%"],
  ["横浜市(神奈川)", "3,750,952人", "-0.7%", "25.0%", "10.7%"],
  ["つくば市(茨城)", "268,832人", "+11.2%", "18.7%", "14.5%"],
  ["青ヶ島村(東京)", "168人", "-0.6%", "22.6%", "8.9%"],
];

const CHAPTER_GROUPS = [
  ["導入", "表紙(実写真+4つの複合スコア)/ 本レポートの使い方(キーファクトと目的別ガイド)/ エグゼクティブサマリー(強み・注視点・長期的な課題)"],
  ["基礎データ", "基本プロフィール(全国順位・平均と一覧比較)/ 人口動態と将来推計(2050年まで)/ 財政健全度(5指標の比較とレーダー)"],
  ["分野別の診断", "産業・雇用・所得 / 医療・福祉・子育て・生活基盤 / 住宅・地価・ふるさと納税"],
  ["掛け合わせ分析", "類似自治体ベンチマーク(近い10団体)/ 多角分析① 2指標の類型化(3次分析)/ 多角分析② 2050年シナリオ試算(4次分析)/ ビジネス判断のための指標"],
  ["まとめ", "考察(書き下ろしの読み解き)/ 診断と展望 / 付録(全指標の定義・算出方法・出典)"],
];

const FAQS = [
  {
    q: "納期はどれくらいですか？",
    a: "内容と範囲を確認したうえで、ご連絡時にご案内します。",
  },
  {
    q: "特定の指標を深掘りしたり、比較先を指定したりできますか？",
    a: "比較したい自治体をご指定いただけます。追加の指標や独自の集計が必要な場合は、ご連絡時にご相談ください。",
  },
  {
    q: "データの出典と鮮度は？",
    a: "国勢調査(2020年・2025年)、地方財政状況調査、市町村税課税状況等の調、ふるさと納税に関する現況調査、国立社会保障・人口問題研究所の将来推計など、すべて公的統計です。各レポートの付録に出典と算出方法を明記しています。",
  },
  {
    q: "社内で共有したり、提案書に引用したりできますか？",
    a: "利用範囲はご連絡いただいた際に、用途に合わせてご案内します。出典を明記した引用は可能です。再配布はご遠慮ください。",
  },
  {
    q: "RESASやe-Statなど、無料の公的ツールとの違いは？",
    a: "RESASやe-Statは無料で高機能です。本レポートが提供するのはデータそのものではなく、複数自治体を同じ物差しで横並びにした順位と考察、会議や商談にそのまま渡せるPDFの形、そして「調べる時間」です。ご自身で集計できる方には無料ツールで十分な場面も多い、というのが正直なところです。",
  },
];

export default function Page() {
  return (
    <main style={wrap}>
      <p style={eyebrow}>MUNICIPAL RESEARCH REPORT</p>
      <h1 style={h1}>自治体調査レポート</h1>

      <p style={lead}>
        1つの自治体を、財政だけでなく人口・産業・医療・住宅・将来推計まで
        総合的に診断した<strong>全17ページ前後のPDFレポート</strong>です。
        現地の実写真、全自治体同一基準のスコアと順位、2指標を掛け合わせた
        類型分析、2050年までのシナリオ試算、書き下ろしの考察まで収録。
        本レポートは、公開統計を全自治体同一の計算式で処理し、算出方法と出典を
        明記したうえで考察を書き下ろしています。無料サンプル5件で、収録項目・
        図表・考察の粒度を事前に確認できます。
        なお本レポートは、自治体に優劣の烙印を押すためのものではありません。
        順位は「全国の中での立ち位置」を示す物差しであり、下位の分野は
        その地域の苦手分野・伸びしろとして読み解きます。
        まず無料サンプルで、収録項目と考察の粒度をご確認ください。
      </p>

      <div style={{ ...sampleBox, margin: "20px 0" }}>
        <p style={{ ...sampleDesc, marginBottom: 10 }}>
          <strong>サンプルのデータ基準について(サンプルを見る前にご確認ください)。</strong>
          無料サンプル5件は基準年が混在しています。人口と人口増減率は
          <strong>2025年国勢調査</strong>に更新済みですが、高齢化率・
          「1人あたり」指標の分母・複合スコア・類似団体の選定は
          2020年国勢調査の人口を基準に計算した制作時点のものです。
          将来推計と2050年試算は2020年が起点です。
          当サイトの自治体ページは2025年国勢調査ベースに更新されているため、
          人口などの数字がサンプルと異なる場合があります。本ページでは、
          実データで再計算できる人口・高齢化率・子ども割合を2025年基準に
          更新しました(下の「2025年基準で再計算した現在値」)。
          一方、PDFサンプル本体と財政健全度・子育て世代吸引力の順位、
          2050年試算は、複合スコアが2020年人口を分母・起点に全自治体で
          計算されているため、2020年基準のままです。5件だけを差し替えると
          順位の母数と比較基準が崩れるため、更新は全自治体の再計算と
          セットで行います。サンプルはレポートの構成・図表・考察の粒度を
          確認するためのもので、最新の数字そのものではありません。
          制作するレポートのデータ時点は、ご連絡いただいた際にご案内します。
        </p>
        <DataYearBadge
          dataYear="サンプルは人口2025年・高齢化率と1人あたり指標は2020年人口基準・推計は2020年起点"
          source="国勢調査・地方財政状況調査ほか公的統計"
        />
      </div>

      <h2 style={h2}>対象読者 ― こんな方に、こんな方には不要です</h2>
      <table style={tbl}>
        <tbody>
          <tr>
            <td style={{ ...td, fontWeight: 700, whiteSpace: "nowrap" }}>自治体で働く方</td>
            <td style={td}>議会・委員会の説明資料の下敷き、総合計画や施政方針の現状分析、ふるさと納税や移住施策の優先順位付けに。自団体の全国順位と類似団体との差を、集計作業なしで確認できます。</td>
          </tr>
          <tr>
            <td style={{ ...td, fontWeight: 700, whiteSpace: "nowrap" }}>企業・事業者の方</td>
            <td style={td}>自治体向け営業の優先順位付け、進出・出店の候補地の一次スクリーニング、医療・介護の出店や継続の判断材料に。財政力と課題の所在を商談前に把握できます。</td>
          </tr>
          <tr>
            <td style={{ ...td, fontWeight: 700, whiteSpace: "nowrap" }}>個人・メディア・研究者の方</td>
            <td style={td}>移住先を数字で絞り込む判断材料、特集記事の裏付け、研究・提案の土台データに。出典と算出方法を明記しているため、引用の根拠として使えます。</td>
          </tr>
          <tr>
            <td style={{ ...td, fontWeight: 700, whiteSpace: "nowrap" }}>対象でない方</td>
            <td style={td}>RESASやe-Statなどの無料の公的ツールでご自身で集計できる方、現地ヒアリングによる固有情報が必要な方には、本レポートは不要です。本レポートが提供するのはデータそのものではなく、横並びの順位と考察、資料の形、そして調べる時間です。</td>
          </tr>
        </tbody>
      </table>
      <p style={p}>
        なお、提供実績や導入事例の数値は本ページに掲載していません。
        判断材料は、無料サンプル5件の実物と、付録に明記した
        出典・算出方法の開示です。実績の数字ではなく、中身でご判断ください。
      </p>

      <h2 style={h2}>無料サンプル5件 ― 比較表</h2>
      <table style={tbl}>
        <thead>
          <tr>
            <th style={th}>サンプル</th>
            <th style={th}>規模・タイプ</th>
            <th style={th}>財政健全度</th>
            <th style={th}>見どころ</th>
            <th style={th}>おすすめの読者</th>
          </tr>
        </thead>
        <tbody>
          {SAMPLES_MATRIX.map((r) => (
            <tr key={r[0]}>
              <td style={{ ...td, fontWeight: 700 }}>{r[0]}</td>
              <td style={td}>{r[1]}</td>
              <td style={td}>{r[2]} / 1,717団体</td>
              <td style={td}>{r[3]}</td>
              <td style={td}>{r[4]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.8 }}>
        ※「財政健全度」の順位は、PDFサンプル本体に記載された、財政4指標が揃う全国1,717団体の中での順位です(本サイトの財政健全度ランキングは人口3,000人以上の1,552団体が対象のため、順位が異なります)。
        下のサンプル紹介文の財政健全度は、現行データ（財政4指標が揃う1,718団体）で再計算した値のため、この比較表・PDF本体の順位と1位前後ずれる場合があります（夕張市は比較表1,717位／現行1,718位、横浜市は比較表515位／現行514位、青ヶ島村は比較表1,281位／現行1,282位。泊村2位とつくば市117位は現行データでも同じ順位です）。
        また、サンプル紹介文中の「1人あたり」指標や高齢化率などの割合は、2020年国勢調査の人口を基準に計算しています(各レポート本体の算出基準と同じです)。
      </p>

      <h2 style={h2}>サンプルのデータ年次と読み方</h2>
      <table style={tbl}>
        <tbody>
          <tr>
            <td style={{ ...td, fontWeight: 700, whiteSpace: "nowrap" }}>人口の基準</td>
            <td style={td}>人口と人口増減率は2025年国勢調査に更新済みです。一方、高齢化率・「1人あたり」指標の分母・複合スコア・類似団体の選定は2020年国勢調査の人口が基準で、将来推計・2050年試算は2020年が起点です。項目ごとの基準年はこの表と下の再計算表で確認してください。</td>
          </tr>
          <tr>
            <td style={{ ...td, fontWeight: 700, whiteSpace: "nowrap" }}>財政健全度の母数</td>
            <td style={td}>比較表とPDFサンプル本体は、制作時点に財政4指標が揃っていた全国1,717団体(福島県双葉町を母数に加える前)の中での順位です。下のサンプル紹介文は、双葉町を加えた現行データの1,718団体(全1,741市区町村から財政力指数が収録されていない東京23区を除いた母数)で再計算した値のため、同じ自治体でも順位が1位前後ずれる場合があります。本サイトの財政健全度ランキング(2020年人口3,000人以上の1,575自治体から東京23区を除いた1,552団体が対象)とも母数が違うため、順位が一致しません。母数の定義は算出方法ページにまとめています。</td>
          </tr>
          <tr>
            <td style={{ ...td, fontWeight: 700, whiteSpace: "nowrap" }}>子育て世代吸引力の母数</td>
            <td style={td}>比較表とサンプル紹介文の子育て世代吸引力（横浜市171位・青ヶ島村72位）は、人口による制限を設けず、指標が揃う全1,740自治体の中での順位です。本サイトの子育て世代吸引力ランキングは2020年人口3,000人以上の1,575自治体が対象のため、横浜市は119位、青ヶ島村は対象外となります。サンプルとサイトランキングの順位の違いは、2020年基準であることによる年次の差だけでなく、母数の定義（人口制限の有無）の違いによるものです。</td>
          </tr>
          <tr>
            <td style={{ ...td, fontWeight: 700, whiteSpace: "nowrap" }}>将来推計</td>
            <td style={td}>国立社会保障・人口問題研究所の将来推計人口をもとに、2050年までの人口と、財政・医療を掛けたシナリオ試算を収録しています。試算であり、将来を保証するものではありません。</td>
          </tr>
          <tr>
            <td style={{ ...td, fontWeight: 700, whiteSpace: "nowrap" }}>サイトとの時点の差</td>
            <td style={td}>サンプルは制作時点の統計で作られています。当サイトの自治体ページは2025年国勢調査ベースに更新されているため、人口などの数字がサンプルと異なる場合があります。最新の数字は各自治体ページで、レポートの構成と考察の粒度はサンプルでご確認ください。</td>
          </tr>
          <tr>
            <td style={{ ...td, fontWeight: 700, whiteSpace: "nowrap" }}>制作時のデータ時点</td>
            <td style={td}>制作するレポートでは、付録に出典とデータの時点を明記します。統計の更新状況により、サンプルより新しい年次のデータで制作する場合があります。制作前に、対象自治体とあわせてデータ時点をご案内します。</td>
          </tr>
        </tbody>
      </table>

      <h2 style={h2}>サンプル5件 ― 2025年基準で再計算した現在値</h2>
      <p style={p}>
        下表は、2025年国勢調査の人口・年齢別人口から再計算した現在値です。
        PDFサンプル本体の数字(2020年基準)とは時点が異なるため、
        確認では「構成と粒度はサンプル、人口の現在値は下表と
        各自治体ページ」でご覧ください。
      </p>
      <table style={tbl}>
        <thead>
          <tr>
            <th style={th}>サンプル</th>
            <th style={th}>人口(2025年)</th>
            <th style={th}>2020年比</th>
            <th style={th}>高齢化率(2025年)</th>
            <th style={th}>子ども割合(2025年)</th>
          </tr>
        </thead>
        <tbody>
          {SAMPLES_2025.map((r) => (
            <tr key={r[0]}>
              <td style={{ ...td, fontWeight: 700 }}>{r[0]}</td>
              <td style={td}>{r[1]}</td>
              <td style={td}>{r[2]}</td>
              <td style={td}>{r[3]}</td>
              <td style={td}>{r[4]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.8 }}>
        ※出典は総務省統計局「令和7年国勢調査 人口等基本集計」。高齢化率は65歳以上人口、子ども割合は15歳未満人口を総人口で割った値です。
        財政健全度・子育て世代吸引力の順位と2050年試算は、全自治体を2020年人口基準で計算した複合スコアのため本表では更新していません(理由は上記のとおり)。
      </p>

      <div style={sampleBox}>
        <div style={sampleLabel}>サンプル①</div>
        <h2 style={sampleTitle}>北海道 泊村 ― 財政健全度 全国2位</h2>
        <p style={sampleDesc}>
          原子力発電所が立地し、財政力指数1.49、歳入は住民1人あたり
          約319万円(PDFサンプルの2020年人口基準の値)。財政健全度は現行データの全国1,718団体中2位（PDFサンプル本体では1,717団体中2位）という突出した事例です。
          一方で2050年の人口は786人、高齢化率50%到達は2046年頃という
          転換点まで試算し、「豊かさと縮小の同居」を多角的に診断しています。
        </p>
        <img src="/reports/preview-tomari-cover-01.webp" alt="泊村レポート表紙のプレビュー" style={previewImg} loading="lazy" />
        <img src="/reports/preview-tomari-analysis-12.webp" alt="泊村レポート多角分析ページのプレビュー" style={previewImg} loading="lazy" />
        <br />
        <a
          href="/reports/tomari-mura_fiscal-health-report_sample.pdf"
          style={downloadButton}
          target="_blank"
          rel="noopener noreferrer"
        >
          PDFサンプルを見る(無料)
        </a>
        <p style={sampleDesc}>
          泊村の最新の人口・財政データは
          <Link href="/city/01403" style={{ color: "#2563eb" }}>泊村のデータページ</Link>
          でも確認できます。
        </p>
      </div>

      <div style={sampleBox}>
        <div style={sampleLabel}>サンプル②</div>
        <h2 style={sampleTitle}>北海道 夕張市 ― 財政の立て直しに挑むまち</h2>
        <p style={sampleDesc}>
          財政健全度は現行データの全国1,718団体中1,718位（PDFサンプル本体では1,717団体中1,717位）、実質公債費比率67.4%、
          経常収支比率123.5%。数字の上では最も厳しい位置にありますが、
          このレポートの目的は自治体に優劣をつけることではありません。
          課題の大きさを正確に測り、立て直しに向けた論点を整理することです。
          注目される自治体こそ、感情ではなくデータで現在地を確認する
          材料として使ってほしいサンプルです。
        </p>
        <img src="/reports/preview-yubari-summary-03.webp" alt="夕張市レポート要約ページのプレビュー" style={previewImg} loading="lazy" />
        <br />
        <a
          href="/reports/yubari-shi_fiscal-health-report_sample.pdf"
          style={downloadButton}
          target="_blank"
          rel="noopener noreferrer"
        >
          PDFサンプルを見る(無料)
        </a>
        <p style={sampleDesc}>
          夕張市の最新の人口・財政データは
          <Link href="/city/01209" style={{ color: "#2563eb" }}>夕張市のデータページ</Link>
          でも確認できます。
        </p>
      </div>

      <div style={sampleBox}>
        <div style={sampleLabel}>サンプル③</div>
        <h2 style={sampleTitle}>神奈川県 横浜市 ― 日本最大の市(人口375万人)</h2>
        <p style={sampleDesc}>
          財政健全度は現行データで514位（PDFサンプル本体では515位）、子育て世代吸引力は人口制限のない全1,740自治体中171位です（本サイトのランキングは人口3,000人以上の1,575自治体が対象で119位。母数の定義が異なります）。
          「大きな自治体は分析しなくても分かる」という先入観に反して、
          大都市にも順位と診断は必要です。政令市の幹部・職員の方、
          大都市への進出を考える企業の方に、まず見てほしいサンプルです。
        </p>
        <img src="/reports/preview-yokohama-cover-01.webp" alt="横浜市レポート表紙のプレビュー" style={previewImg} loading="lazy" />
        <br />
        <a
          href="/reports/yokohama-shi_municipal-report_sample.pdf"
          style={downloadButton}
          target="_blank"
          rel="noopener noreferrer"
        >
          PDFサンプルを見る(無料)
        </a>
        <p style={sampleDesc}>
          横浜市の最新の人口・財政データは
          <Link href="/city/14100" style={{ color: "#2563eb" }}>横浜市のデータページ</Link>
          でも確認できます。
        </p>
      </div>

      <div style={sampleBox}>
        <div style={sampleLabel}>サンプル④</div>
        <h2 style={sampleTitle}>茨城県 つくば市 ― 人口+11.2%の急成長都市</h2>
        <p style={sampleDesc}>
          財政健全度は117位、財政力指数1.06、高齢化率は2025年基準で18.7%
          (PDFサンプル本体は2020年基準の18.9%)。
          GX戦略地域のデータセンター集積地にも選ばれた、いま最も
          勢いのある自治体のひとつです。ただし2050年には人口減少に
          転じる推計で、「成長の先」まで診断しています。
          成長自治体の職員の方、立地を検討する企業の方に。
        </p>
        <img src="/reports/preview-tsukuba-cover-01.webp" alt="つくば市レポート表紙のプレビュー" style={previewImg} loading="lazy" />
        <br />
        <a
          href="/reports/tsukuba-shi_municipal-report_sample.pdf"
          style={downloadButton}
          target="_blank"
          rel="noopener noreferrer"
        >
          PDFサンプルを見る(無料)
        </a>
        <p style={sampleDesc}>
          つくば市の最新の人口・財政データは
          <Link href="/city/08220" style={{ color: "#2563eb" }}>つくば市のデータページ</Link>
          でも確認できます。
        </p>
      </div>

      <div style={sampleBox}>
        <div style={sampleLabel}>サンプル⑤</div>
        <h2 style={sampleTitle}>東京都 青ヶ島村 ― 人口168人、日本最小の自治体</h2>
        <p style={sampleDesc}>
          住民全員が大型バス4台に乗れてしまう、日本でいちばん小さな村。
          医師は1人、なのに子育て世代吸引力は人口制限のない全1,740自治体中72位という
          意外な結果も出ました（本サイトのランキングは人口3,000人以上の1,575自治体が対象のため、青ヶ島村は対象外です。母数の定義が異なります）。統計上の「双子」は北海道の留寿都村。
          小さな自治体の職員の方も、数字好きの方も、楽しめるサンプルです。
        </p>
        <img src="/reports/preview-aogashima-cover-01.webp" alt="青ヶ島村レポート表紙のプレビュー" style={previewImg} loading="lazy" />
        <br />
        <a
          href="/reports/aogashima-mura_municipal-report_sample.pdf"
          style={downloadButton}
          target="_blank"
          rel="noopener noreferrer"
        >
          PDFサンプルを見る(無料)
        </a>
        <p style={sampleDesc}>
          青ヶ島村の最新の人口・財政データは
          <Link href="/city/13402" style={{ color: "#2563eb" }}>青ヶ島村のデータページ</Link>
          でも確認できます。
        </p>
      </div>

      <h2 style={h2}>レポートの構成(全17ページ前後)</h2>
      <table style={tbl}>
        <thead>
          <tr>
            <th style={th}>ブロック</th>
            <th style={th}>収録内容</th>
          </tr>
        </thead>
        <tbody>
          {CHAPTER_GROUPS.map(([g, d]) => (
            <tr key={g}>
              <td style={{ ...td, fontWeight: 700, whiteSpace: "nowrap" }}>{g}</td>
              <td style={td}>{d}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2 style={h2}>無料ツールとの使い分け</h2>
      <p style={p}>
        RESASやe-Statなどの無料の公的ツールでご自身で集計できる方には、
        本レポートは不要な場合が多い、というのが正直なところです。
        本レポートが提供するのはデータそのものではなく、全自治体を同じ物差しで
        横並びにした順位と考察、会議や商談にそのまま渡せるPDFの形です。
        収録内容と出典は無料サンプル5件と付録の開示で確認できます。
      </p>

      <h2 style={h2}>レポートの提供について</h2>
      <p style={p}>
        自治体調査レポートは、ご希望の自治体と用途に合わせて提供します。
        対象の自治体名、用途(説明資料・商談前調査・移住検討など)、
        比較したい自治体がある場合はその自治体名を添えて、
        <Link prefetch={false} href="/contact" style={link}>
          お問い合わせページ
        </Link>
        からご連絡ください。収録範囲、データ時点、提供の形、利用範囲は、
        内容を確認したうえでご案内します。
      </p>
      <p style={p}>
        まず無料サンプル5件で、収録項目・図表・考察の粒度をご確認ください。
        規模やタイプの近いサンプル(大都市・急成長都市・小規模自治体など)を
        見ると、提供後のイメージがつかみやすくなります。
      </p>

      <h2 style={h2}>よくある質問</h2>
      <div>
        {FAQS.map((f) => (
          <p key={f.q} style={p}>
            <strong>Q. {f.q}</strong>
            <br />
            A. {f.a}
          </p>
        ))}
      </div>
      <p style={{ ...p, marginTop: 36 }}>
        ご希望の自治体名と用途を添えて、
        <Link prefetch={false} href="/contact" style={link}>お問い合わせページ</Link>
        からご連絡ください。
      </p>
    </main>
  );
}

const wrap: React.CSSProperties = {
  maxWidth: 800,
  margin: "0 auto",
  padding: 20,
};

const eyebrow: React.CSSProperties = {
  color: "var(--indigo)",
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: "0.08em",
  marginBottom: 4,
};

const h1: React.CSSProperties = {
  marginTop: 4,
};

const h2: React.CSSProperties = {
  marginTop: 36,
};

const h3: React.CSSProperties = {
  marginTop: 24,
  marginBottom: 8,
};

const lead: React.CSSProperties = {
  color: "var(--muted)",
  fontSize: 16,
  lineHeight: 1.9,
};

const p: React.CSSProperties = {
  lineHeight: 1.9,
};

const ul: React.CSSProperties = {
  lineHeight: 1.9,
  paddingLeft: 20,
};

const li: React.CSSProperties = {
  marginBottom: 8,
};

const link: React.CSSProperties = {
  color: "var(--indigo)",
};

const sampleBox: React.CSSProperties = {
  background: "var(--surface)",
  border: "1px solid var(--line)",
  borderRadius: 14,
  padding: "24px 28px",
  margin: "28px 0",
};

const sampleLabel: React.CSSProperties = {
  display: "inline-block",
  fontSize: 11,
  fontWeight: 700,
  color: "var(--indigo)",
  border: "1px solid var(--indigo)",
  borderRadius: 4,
  padding: "2px 8px",
  marginBottom: 10,
};

const sampleTitle: React.CSSProperties = {
  margin: "0 0 8px",
};

const sampleDesc: React.CSSProperties = {
  color: "var(--muted)",
  lineHeight: 1.8,
  marginBottom: 18,
};

const downloadButton: React.CSSProperties = {
  display: "inline-block",
  padding: "8px 14px",
  border: "1px solid var(--indigo)",
  color: "var(--indigo)",
  textDecoration: "none",
  fontWeight: 700,
  fontSize: 14,
};

const previewImg: React.CSSProperties = {
  width: "48%",
  maxWidth: 330,
  height: "auto",
  border: "1px solid var(--line)",
  borderRadius: 8,
  marginRight: 8,
  verticalAlign: "top",
};

const chapterRow: React.CSSProperties = {
  lineHeight: 1.8,
  margin: "0 0 10px",
};

const tbl: React.CSSProperties = {
  width: "100%",
  borderCollapse: "collapse",
  margin: "14px 0 22px",
  fontSize: 13.5,
  lineHeight: 1.7,
};

const th: React.CSSProperties = {
  border: "1px solid var(--line)",
  background: "var(--indigo)",
  color: "#fff",
  padding: "8px 10px",
  textAlign: "left",
  fontWeight: 700,
};

const td: React.CSSProperties = {
  border: "1px solid var(--line)",
  padding: "8px 10px",
  verticalAlign: "top",
};

const tdGroup: React.CSSProperties = {
  border: "1px solid var(--line)",
  padding: "8px 10px",
  verticalAlign: "top",
  background: "var(--surface)",
  fontWeight: 700,
};
