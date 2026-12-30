import type { Metadata } from "next";

import OperatorMark from "@/components/OperatorMark";
import ShowcaseArticles from "@/components/ShowcaseArticles";
import { articleEntries, NOINDEX_ARTICLE_SLUGS } from "@/lib/articles";
import { getMunicipalities2025 } from "@/lib/city2025";
import { COMMENTARY } from "@/lib/rankingCommentary";
import { AGRI_PUBLISHED } from "@/lib/agriOutput";

export const metadata: Metadata = {
  alternates: { canonical: "/about" },
  title: "このサイトについて",
  description:
    "全国自治体データランキングの目的、データの出典、更新頻度、運営者情報、執筆方針、広告・アフィリエイトの表記について説明しています。",
};

export default function Page() {
  // 記事の実数: 全件(articleEntries)には、代表記事へ統合・集約した
  // 補助記事(NOINDEX_ARTICLE_SLUGS)も含まれる。補助記事は検索の入口を
  // 代表記事に集約するためnoindexとし、sitemapにも載せていない。
  // そのため「全件」と「sitemap掲載件数」は一致しない。
  const mainArticleCount = articleEntries.filter(
    (a) => !NOINDEX_ARTICLE_SLUGS.has(a.slug)
  ).length;
  const auxiliaryArticleCount = articleEntries.length - mainArticleCount;

  return (
    <main style={wrap}>
      <h1 style={h1}>このサイトについて</h1>

      <p style={p}>
        「全国自治体データランキング」は、全国1,700以上の市区町村の人口・出生率・高齢化率・
        人口密度・面積・財政力指数などを、誰でも分かりやすく比較・閲覧できることを目的に運営しているサイトです。
      </p>

      <h2 style={h2}>データの出典</h2>
      <p style={p}>
        掲載しているデータは、総務省統計局が提供する政府統計の総合窓口「e-Stat」など、
        公的機関が公表するオープンデータを出典としています。各ページの下部に、利用したデータの出典を明記しています。
        データセットごとの出典・対象年・算出方法と、独自スコアの計算方法は
        <a href="/methodology" style={link}>
          データの出典と算出方法
        </a>
        にまとめています。
      </p>

      <h2 style={h2}>データの加工・可視化について</h2>
      <p style={p}>
        公開されている統計データをそのまま転載するのではなく、当サイトが指標の計算・自治体間の比較・
        ランキング化・解説文の作成を行っています。データの見方や背景については、各ランキングページの解説、
        および「データ分析記事」で補足しています。
      </p>

      <h2 style={h2}>更新頻度</h2>
      <p style={p}>
        統計データは、公的機関による公表タイミングに合わせて定期的に更新しています。
        ただし、統計の性質上、実際の最新の自治体情報と時差が生じる場合があります。
      </p>

      <h2 style={h2}>運営者情報</h2>
      <div
        style={{
          display: "flex",
          gap: 16,
          alignItems: "center",
          background: "#f8fafc",
          border: "1px solid #e5e7eb",
          borderRadius: 12,
          padding: "16px 18px",
          margin: "12px 0 16px",
        }}
      >
        <OperatorMark size={56} />
        <div>
          <div style={{ fontWeight: 800, fontSize: 16, color: "#111827" }}>
            全国自治体データランキング 運営者（Openwave）
          </div>
          <div style={{ fontSize: 13, color: "#1d4ed8", fontWeight: 600, margin: "2px 0 4px" }}>
            元自治体職員・現データコンサルタント
          </div>
          <div style={{ fontSize: 13, color: "#4b5563", lineHeight: 1.8 }}>
            運営形態：個人運営／お問い合わせ：
            <a href="/contact" style={link}>
              お問い合わせページ
            </a>
            からご連絡ください
          </div>
        </div>
      </div>
      <p style={p}>
        当サイトは個人が運営しています。
      </p>
      <p style={p}>
        運営者は、地方自治体の職員として行政のDX推進やオープンデータの
        利活用促進に携わってきました。統計や行政データが公開されていても、
        専門的なフォーマットのまま埋もれてしまい、本当に必要としている人に
        届いていない現場を数多く見てきたことが、このサイトを作った原点です。
      </p>
      <p style={p}>
        その後はデータサイエンティストとして、IT企業でのコンサルティング業務にも従事し、
        現在も、データ分析・可視化を通じて意思決定を支援する仕事に携わっています。
        行政・民間あわせて10年以上、IT・オープンデータに関わってきた経験を活かし、
        埋もれがちな公共データを、少しでも多くの人が使える形で発信していきたいと考えています。
      </p>
      <h2 style={h2}>運営者が決めていること：順位で終わらせないための判断</h2>
      <p style={p}>
        このサイトで一番気をつけているのは、順位を「良い自治体・悪い自治体」の
        判定にしないことです。順位は、その自治体が全国の中でどこに立っているかを
        示す物差しでしかありません。下位に来た分野は、運営者は「苦手分野・伸びしろ」
        と書くようにしています。住んでいる人にとって大事なのは、全国何位かよりも、
        自分の暮らしの条件に合うかどうかだからです。
      </p>
      <p style={p}>
        記事を作るときも、単一の指標のランキングで終わらせず、指標同士を
        掛け合わせて「なぜそう見えるのか」を確かめることを原則にしています。
        たとえば「財政に余裕がある街ほど子どもが生まれるのか」は、1,660自治体で
        掛け合わせると相関-0.10とほぼ無関係でした。「空き家が多い街に人は
        戻ってくるのか」は順位相関-0.54で、空き家は住みやすさの余りではなく
        人の動きの結果である場合が多い、という読み方になりました。
        直感に反する結果が出たときこそ、そのまま出す。それが運営者の判断です。
      </p>
      <p style={p}>
        数字の読み方で運営者が毎回確かめているのは、分母です。
        「子ども1人あたり教育費が多い街ほど子育て世帯は集まるのか」では、
        順位相関-0.46の正体は、子どもが少ない街ほど1人あたりが大きく見える
        分母の構造でした。公民館数の比較では、公民館が0館の自治体を母数から
        外すと「同規模の約96%が上回る」という誤った姿になることに気づき、
        0館の自治体も含めて再計算し直しました（正しくは約69%）。
        率や1人あたりの数字は、分母を間違えると結論が反転します。
      </p>

      <h2 style={h2}>検証の記録：間違いを見つけて直した履歴</h2>
      <p style={p}>
        運営者は、記事・ランキング・自治体ページの記載を一次データと突き合わせる
        ファクトチェックを定期的に行っています。見つかった不整合は、隠さず直して
        記録に残す方針です。最近の例を挙げます。
      </p>
      <ul style={ul}>
        <li>
          北海道泊村の面積が535.35km²と誤って表示されていたため、出典と照合して
          82.27km²に修正しました。
        </li>
        <li>
          データが未収録だった福島県双葉町を追加し、全国1,741市区町村を
          収録しました。2020年の人口が0のため増減率を定義できない自治体は、
          母数から除く場合はその旨を各ページに明記しています。
        </li>
        <li>
          教育費の掛け合わせ記事で、本文の説明と表の抽出条件が食い違い、
          表が空になっていた箇所を、定義をそろえて修正しました。
        </li>
        <li>
          ふるさと納税の「1人あたり」金額が古い人口で割られていたため、
          2025年国勢調査の人口で割り直しました。
        </li>
      </ul>
      <p style={p}>
        自治体ページは全1,741市区町村分を用意していますが、検索エンジンに
        代表として提示するのは人口15万人以上の自治体ページに絞っています。
        全ページを同じ重さで推すと、本当に読んでほしい分析記事や代表的な
        自治体ページが埋もれてしまうためです。人口15万人未満のページも
        サイト内では通常どおり閲覧・比較できます。
      </p>

      <h2 style={h2}>やらないこと</h2>
      <ul style={ul}>
        <li>自治体に低い評価や、評判を落とす言い方をしないこと。</li>
        <li>相関を因果として断定しないこと。理由がデータから分からないときは、推察と明記すること。</li>
        <li>広告やアフィリエイトの都合で順位・解説を変えないこと。ふるさと納税の紹介は、内容に合う記事にだけ入れています。</li>
        <li>出典・基準年・母数を書かずに数字だけを出すこと。</li>
      </ul>

      <p style={p}>
        同じ運営者が、オープンデータを使った他のサイトも運営しています。
        <a
          href="https://data-mikke-lab.vercel.app/"
          target="_blank"
          rel="noopener noreferrer"
          style={link}
        >
          データみっけ
        </a>
        では都道府県別のオープンデータをランキング・比較形式で、
        <a
          href="https://civic-scope-funabashi.vercel.app/"
          target="_blank"
          rel="noopener noreferrer"
          style={link}
        >
          CivicScope船橋
        </a>
        では船橋市のオープンデータを人口・子育て・防災など
        分野別のダッシュボードで、それぞれ発信しています。
      </p>

      <p style={p}>
        記事は2026年2月から公開しており、データの更新や記事の追加・見直しを続けています。
      </p>

      <h2 style={h2}>収録データの規模</h2>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 10,
          margin: "12px 0 8px",
        }}
      >
        {[
          { label: "収録自治体", value: `${getMunicipalities2025().length.toLocaleString()}市区町村` },
          { label: "ランキング", value: `${Object.keys(COMMENTARY).length}種類＋農業${AGRI_PUBLISHED.length}品目` },
          { label: "データ分析記事", value: `${articleEntries.length}本` },
        ].map((s) => (
          <div
            key={s.label}
            style={{ border: "1px solid #e5e7eb", borderRadius: 12, padding: "12px 14px", background: "#fff" }}
          >
            <div style={{ fontSize: 12, color: "#6b7280", fontWeight: 700 }}>{s.label}</div>
            <div style={{ fontSize: 17, fontWeight: 800, color: "#111827", marginTop: 2 }}>{s.value}</div>
          </div>
        ))}
      </div>
      <p style={p}>
        データ分析記事は全{articleEntries.length}本で、内訳は代表記事
        {mainArticleCount}本と、代表記事へ統合・集約した補助記事
        {auxiliaryArticleCount}本です。補助記事は内容が代表記事と
        重なるため、検索エンジン向けにはnoindexとし、サイトマップ
        (sitemap.xml)にも載せていません。そのため、サイトマップに
        掲載される記事は代表記事の{mainArticleCount}本です。
      </p>
      <p style={p}>
        すべての自治体ページに、その自治体の順位・全国や県内での位置づけ・将来推計など、
        収録データから計算した読み解きを載せています。数値の出典と算出方法は
        <a href="/methodology" style={link}>
          データの出典と算出方法
        </a>
        にまとめています。
      </p>

      <h2 style={h2}>更新と検証の記録</h2>
      <ul style={ul}>
        <li>
          2026年11月：全ランキングの各行から自治体ページへ内部リンクを整備し、ほぼすべての
          ランキングページに、データから計算した集計解説(分布・中央値・人口規模別の傾向など)を
          付けました。
        </li>
        <li>
          2026年12月：令和7年(2025年)国勢調査の確定値に合わせて、人口・高齢化率・子ども割合などの
          数値を全面で差し替えました。あわせて、記事・ランキング・自治体ページを一次データと
          突き合わせる定期ファクトチェックで見つかった記載の不整合16件(割合の誤りや古い順位の
          残存など)を、出典と照合して修正しました。
        </li>
        <li>
          2026年12月：これまでデータが未収録だった福島県双葉町を追加し、全国の全市区町村を
          収録しました。自治体ページには「県内での位置づけ」など、データから生成する
          読み解きも順次追加しています。
        </li>
      </ul>
      <p style={p}>
        統計は公表のたびに古くなるため、出典の公表に合わせて再取得と再計算を続けています。
        修正した内容は、各ページの更新日とあわせて記録しています。
      </p>

      <h2 style={h2}>代表的な独自分析</h2>
      <p style={p}>
        当サイトの中心は、公的統計の転載ではなく、指標を掛け合わせて読み解く分析記事です。
        代表的な10本を挙げます。計算式・重み・限界は
        <a href="/methodology" style={link}>データの出典と算出方法</a>
        にまとめています。
      </p>
      <ShowcaseArticles heading="まず読んでほしい10本" />

      <h2 style={h2}>目的別ガイドとデータ公開</h2>
      <p style={p}>
        ランキングは候補を絞るための途中の道具です。目的ごとに、
        使うランキングと比較ツール、数字の読み方と誤解ポイント、
        候補の絞り込み例、最終確認チェックリストまでをまとめた
        <a href="/guides" style={link}>
          目的別ガイド
        </a>
        を公開しています(
        <a href="/guides/child-rearing-migration" style={link}>
          子育て世帯の移住先
        </a>
        ・
        <a href="/guides/elderly-healthcare" style={link}>
          老後の医療体制
        </a>
        ・
        <a href="/guides/stable-finance-towns" style={link}>
          財政が安定した街
        </a>
        )。
      </p>
      <p style={p}>
        あわせて、全1,741市区町村の人口・財政・医療と独自スコアを
        <a href="/data" style={link}>
          CSVダウンロード
        </a>
        で公開し、各指標の定義・計算式・出典・対象年を
        <a href="/data/indicators" style={link}>
          指標の定義一覧
        </a>
        にまとめています。独自スコアの重みを変えた場合の順位変動
        (感度分析)も
        <a href="/methodology" style={link}>
          データの出典と算出方法
        </a>
        で公開しています。
      </p>

      <h2 style={h2}>執筆・監修の方針</h2>
      <ul style={ul}>
        <li>
          e-Statなどの公的機関が公表するデータを出典とし、出典・対象年・対象範囲を各ページに明記しています。
        </li>
        <li>
          数値は、掲載データから計算して表示しています。データから言い切れない理由や評価は、断定しません。
        </li>
        <li>
          独自の指標(スコア・指数)は、構成する指標と重みをページ内に明記し、元の指標とあわせて読めるようにしています。
        </li>
        <li>
          他のサイトの文章をそのまま転載せず、当サイト独自の言葉で執筆しています。
        </li>
      </ul>
      <p style={p}>
        詳しくは
        <a href="/editorial-policy" style={link}>
          編集方針
        </a>
        をご覧ください。
      </p>

      <h2 style={h2}>情報の正確性について</h2>
      <p style={p}>
        掲載内容は、正確を期して作成していますが、完全性を保証するものではありません。
        統計には調査時点があり、実際の最新の状況とは差がある場合があります。
        誤りや古い情報を見つけた場合は、確認のうえ速やかに修正しますので、
        <a href="/contact" style={link}>
          お問い合わせページ
        </a>
        からご連絡ください。
      </p>

      <h2 id="ads" style={h2}>広告・アフィリエイトについて</h2>
      <p style={p}>
        当サイトはGoogle AdSenseの審査・配信に備えて広告タグとads.txtを設置しています。広告が表示される場合、その配信にはCookieが使われることがあります。
        記事内で紹介する商品・サービスのリンクには、
        アフィリエイトプログラム(Amazonアソシエイト、楽天アフィリエイト、A8.netなどのASP)を利用したものが含まれ、
        リンク先での購入・申し込みにより、当サイトが報酬を受け取る場合があります。
        広告・アフィリエイトを含むブロックには「PR」と表示しています。
      </p>
      <p style={p}>
        当サイトは、Amazon.co.jpを宣伝しリンクすることで収入を得ることができる手段を提供することを目的に設定された
        アフィリエイトプログラムである、Amazonアソシエイト・プログラムの参加者です。
      </p>
      <p style={p}>
        広告・アフィリエイトの有無によって、ランキングの順位や解説の内容を変えることはありません。
        広告配信とCookieの取り扱いについては、
        <a href="/privacy" style={link}>
          プライバシーポリシー
        </a>
        をご確認ください。
      </p>

      <p style={p}>
        お問い合わせは
        <a href="/contact" style={link}>
          お問い合わせページ
        </a>
        よりお願いいたします。
      </p>

      <h2 style={h2}>よくある質問</h2>
      <p style={p}>
        <strong>Q. 結局、どの自治体が一番住みやすいですか？</strong>
        <br />
        A. 単一の指標だけで「住みやすさ」を決めることはできません。
        人口密度・医療・財政・交通など、重視する条件は人によって
        異なるためです。当サイトの
        <a href="/compare" style={link}>
          自治体比較ツール
        </a>
        で、気になる2つの自治体を並べて見比べていただくのが
        一番実感に近いと思います。
      </p>
      <p style={p}>
        <strong>Q. このランキングは本当に正しいのですか？</strong>
        <br />
        A. 各ページの出典データそのものは公的機関の統計です。
        当サイト側で行っているのは、その数値の集計・比較・
        ランキング化であり、恣意的な操作は行っていません。
        どのデータをもとに、どう計算しているかは、各記事・
        ランキングページ内で明記するようにしています。
      </p>

      <h2 style={h2}>関連ページ</h2>
      <p style={p}>
        データの利用条件については
        <a href="/terms" style={link}>
          利用規約
        </a>
        を、個人情報の取り扱いについては
        <a href="/privacy" style={link}>
          プライバシーポリシー
        </a>
        をご確認ください。
      </p>
    </main>
  );
}

const wrap: React.CSSProperties = {
  maxWidth: 800,
  margin: "0 auto",
  padding: "28px 24px",
  lineHeight: 1.9,
};

const h1: React.CSSProperties = {
  fontSize: 30,
  fontWeight: 800,
  marginBottom: 24,
};

const h2: React.CSSProperties = {
  fontSize: 20,
  fontWeight: 700,
  marginTop: 32,
  marginBottom: 8,
};

const p: React.CSSProperties = {
  color: "#374151",
};

const ul: React.CSSProperties = {
  color: "#374151",
  paddingLeft: 22,
};

const link: React.CSSProperties = {
  color: "#2563eb",
  textDecoration: "underline",
};
