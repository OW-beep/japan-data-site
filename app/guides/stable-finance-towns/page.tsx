import type { Metadata } from "next";
import Link from "next/link";
import { getMunicipalities2025 } from "@/lib/city2025";
import {
  wrap, h1, h2, h3, p, ul, link, noteBox,
  tableWrap, table, th, td, GuideNav, Checklist, DecisionTable, SourceNote, EditorialLog, PrimarySourceQuote, CorrectionBox, fmtInt, fmt1,
} from "../shared";

export const metadata: Metadata = {
  alternates: { canonical: "/guides/stable-finance-towns" },
  title: "財政が安定した街を探す手順｜財政力指数・経常収支比率の読み方",
  description:
    "財政が安定した自治体を探す手順。財政力指数・経常収支比率・実質公債費比率・地方税割合の4つの信号の読み方、組み合わせパターン、実データの絞り込み例と財政を見たあとに確かめることを示します。",
};

function median(values: number[]): number {
  const s = [...values].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
}

export default function Page() {
  const all = getMunicipalities2025();
  const withFinance = all.filter((c) => c.financeIndex != null);
  const financeOver1 = withFinance.filter((c) => (c.financeIndex ?? 0) >= 1).length;
  const medianFinance = median(withFinance.map((c) => c.financeIndex ?? 0));
  const medianBalance = median(
    all.filter((c) => c.ordinaryBalanceRatio != null).map((c) => c.ordinaryBalanceRatio ?? 0)
  );
  const medianDebt = median(
    all.filter((c) => c.realDebtServiceRatio != null).map((c) => c.realDebtServiceRatio ?? 0)
  );
  const medianTaxShare = median(
    all
      .filter((c) => c.totalRevenue && c.localTax != null)
      .map((c) => ((c.localTax ?? 0) / (c.totalRevenue ?? 1)) * 100)
  );

  // 絞り込み例: 人口5万人以上で4指標すべてが目安を満たす自治体
  const filtered = all.filter(
    (c) =>
      c.population >= 50000 &&
      (c.financeIndex ?? 0) >= 0.8 &&
      (c.ordinaryBalanceRatio ?? 999) <= 90 &&
      (c.realDebtServiceRatio ?? 999) <= 10
  );
  const examples = [...filtered]
    .sort((a, b) => (b.financeIndex ?? 0) - (a.financeIndex ?? 0))
    .slice(0, 10);
  // 条件の感度: しきい値を1つ緩めたときの残り方
  const relaxedFinance = all.filter(
    (c) =>
      c.population >= 50000 &&
      (c.financeIndex ?? 0) >= 0.6 &&
      (c.ordinaryBalanceRatio ?? 999) <= 90 &&
      (c.realDebtServiceRatio ?? 999) <= 10
  );
  const relaxedBalance = all.filter(
    (c) =>
      c.population >= 50000 &&
      (c.financeIndex ?? 0) >= 0.8 &&
      (c.ordinaryBalanceRatio ?? 999) <= 95 &&
      (c.realDebtServiceRatio ?? 999) <= 10
  );

  return (
    <main style={wrap}>
      <h1 style={h1}>財政が安定した街を探す手順</h1>
      <p style={p}>
        移住先や長く住む街を選ぶとき、「財政が安定しているか」は
        行政サービスが将来も続くかの土台になります。ただし
        財政力指数が高い街が暮らしやすい街とは限りません。
        工場や発電所の税収で指数が高い街もあれば、指数は低くても
        交付税でサービスが安定している街もあります。このガイドでは、
        4つの信号の読み方を分け、「安定」の意味を分けて候補を探す手順を示します。
      </p>

      <h2 style={h2}>4つの信号を家計に例えて読む</h2>
      <div style={tableWrap}>
        <table style={table}>
          <thead>
            <tr>
              <th style={th}>指標</th>
              <th style={th}>家計の例え</th>
              <th style={th}>全国の中央値</th>
              <th style={th}>読み方</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={td}>
                <Link prefetch={false} href="/ranking/finance" style={link}>
                  財政力指数
                </Link>
              </td>
              <td style={td}>自分の給料で生活費をまかなえるか</td>
              <td style={td}>{medianFinance.toFixed(2)}</td>
              <td style={{ ...td, whiteSpace: "normal" }}>
                1.0以上は地方交付税に頼らず運営できる水準。該当は全国で{fmtInt(financeOver1)}自治体のみ
              </td>
            </tr>
            <tr>
              <td style={td}>
                経常収支比率
              </td>
              <td style={td}>固定費が月収の何%を占めるか</td>
              <td style={td}>{fmt1(medianBalance)}%</td>
              <td style={{ ...td, whiteSpace: "normal" }}>
                低いほど新しい施策に回せる余裕がある。近年は全国的に高止まり
              </td>
            </tr>
            <tr>
              <td style={td}>
                実質公債費比率
              </td>
              <td style={td}>ローン返済が収入に対して重いか</td>
              <td style={td}>{fmt1(medianDebt)}%</td>
              <td style={{ ...td, whiteSpace: "normal" }}>
                18%以上で起債に許可が必要。交付税措置分を差し引くためマイナスもあり得る
              </td>
            </tr>
            <tr>
              <td style={td}>
                歳入に占める地方税の割合
              </td>
              <td style={td}>収入のうち自分の稼ぎの割合</td>
              <td style={td}>{fmt1(medianTaxShare)}%</td>
              <td style={{ ...td, whiteSpace: "normal" }}>
                高いほど国・県の配分への依存が小さい。当サイトの簡易定義(地方税のみ)
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p style={p}>
        いずれも2022年度決算の値です(財政力指数と実質公債費比率は3か年平均)。
        決算ベースのため公表までに時間差があり、「今この瞬間」の財政では
        ありません。推移と最新の予算・決算資料で補う前提で使ってください。
        定義の詳細は
        <Link prefetch={false} href="/data/indicators" style={link}>
          指標の定義一覧
        </Link>
        にまとめています。
      </p>

      <h2 style={h2}>「安定」の意味を3つに分ける</h2>
      <h3 style={h3}>安定A: 自前でまかなえる(財政力指数・地方税割合が高い)</h3>
      <p style={p}>
        税収が厚く、国の配分に左右されにくいタイプです。ただし税収の源が
        特定の工場・発電所・商業施設に集中している場合、その動向で
        財政が振れます。財政力指数の上位には、人口の少ない工業・エネルギー
        立地の自治体が多く含まれます。指数の高さだけでなく、
        「何の税収で成り立っているか」を自治体の決算資料で確かめてください。
      </p>
      <h3 style={h3}>安定B: 余裕を持って運営している(経常収支比率が低い)</h3>
      <p style={p}>
        固定費の割合が低く、新しい施策や急な支出に対応しやすいタイプです。
        子育て支援や高齢者福祉の上乗せ施策が続くかどうかは、この余裕に
        かかっています。逆に経常収支比率が高い街でも、必要なサービスに
        お金を使っている結果の場合があります。比率だけで「無駄が多い」とは
        読めません。
      </p>
      <h3 style={h3}>安定C: 借金の返済負担が軽い(実質公債費比率が低い)</h3>
      <p style={p}>
        将来の住民に返済負担を先送りしていないタイプです。ただし借金は
        学校や道路など長く使う施設のためにするもので、低いことが常に
        良いわけではありません。施設の老朽化が進んでいるのに借りていない
        場合は、将来の更新費用が一気に来ます。公共施設の更新計画と
        あわせて見る指標です。
      </p>
      <div style={noteBox}>
        <strong>組み合わせで読む例:</strong>
        「財政力指数は高いが経常収支比率も高い」街は、収入は厚いが
        固定費も重い状態です。「財政力指数は低いが実質公債費比率も低い」街は、
        交付税に支えられながら借金は抑えている状態です。
        1つの信号で評価せず、4つを並べて型を掴むのが読み方のコツです。
      </div>

      <h2 style={h2}>4指標の条件を満たす自治体</h2>
      <p style={p}>
        例として「人口5万人以上・財政力指数0.8以上・経常収支比率90%以下・
        実質公債費比率10%以下」の4条件を重ねると、全国{fmtInt(all.length)}市区町村のうち
        {fmtInt(filtered.length)}自治体が残ります。財政力指数の高い順の10自治体は
        次のとおりです。
      </p>
      <div style={tableWrap}>
        <table style={table}>
          <thead>
            <tr>
              <th style={th}>自治体</th>
              <th style={th}>人口(2025年)</th>
              <th style={th}>財政力指数</th>
              <th style={th}>経常収支比率</th>
              <th style={th}>実質公債費比率</th>
              <th style={th}>地方税割合</th>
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
                <td style={td}>{(c.financeIndex ?? 0).toFixed(2)}</td>
                <td style={td}>{fmt1(c.ordinaryBalanceRatio ?? 0)}%</td>
                <td style={td}>{fmt1(c.realDebtServiceRatio ?? 0)}%</td>
                <td style={td}>
                  {fmt1(((c.localTax ?? 0) / (c.totalRevenue ?? 1)) * 100)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p style={p}>
        大都市近郊の住宅都市と、製造業の集まる市が並びます。
        条件の置き方で残る候補は変わるため、
        <Link prefetch={false} href="/data" style={link}>
          CSVデータ
        </Link>
        で自分の条件(住みたい地域、人口規模)に合わせて絞り直してください。
        当サイトの
        <Link prefetch={false} href="/ranking/fiscal-health-composite" style={link}>
          財政健全度スコア
        </Link>
        は4指標を等しい重みで合成したものですが、重みを変えると順位は
        動きます(
        <Link prefetch={false} href="/methodology" style={link}>
          感度分析
        </Link>
        )。スコアは入口として使い、4指標そのものを
        <Link prefetch={false} href="/compare" style={link}>
          自治体比較ツール
        </Link>
        で並べて確認するのが確実です。
      </p>

      <h2 style={h2}>財政の数字では分からないこと</h2>
      <ul style={ul}>
        <li>
          <strong>住民サービスの水準:</strong>
          財政に余裕があっても、それを子育て支援に使うか、施設整備に使うかは
          自治体の選択です。自分が使うサービスの内容は公式情報で確認してください。
        </li>
        <li>
          <strong>将来の人口変化:</strong>
          人口が減る見通しの街では、税収と交付税の前提が変わります。
          自治体ページの将来推計人口とあわせて見てください。
        </li>
        <li>
          <strong>単年の特殊事情:</strong>
          大型事業や災害復旧の年は数字が振れます。3か年平均の指標でも、
          決算資料で数年の推移を見るのが安全です。
        </li>
        <li>
          <strong>住民の所得水準:</strong>
          財政力指数は自治体の税収の話で、住民の豊かさではありません。
          住民側の目安は
          <Link prefetch={false} href="/ranking/taxable-income" style={link}>
            納税義務者1人あたり課税対象所得
          </Link>
          を別に見てください(年収とは異なる点に注意)。
        </li>
      </ul>

      <h2 style={h2}>財政を見たあとに確かめること</h2>
      <Checklist
        items={[
          "4指標(財政力指数・経常収支比率・実質公債費比率・地方税割合)を並べ、安定A・B・Cのどの型か掴んだか",
          "税収の源が特定の企業・施設に集中していないか(決算資料の歳入内訳)",
          "直近数年の決算で、指標の推移が悪化方向に続いていないか",
          "将来推計人口で、税収の土台になる人口がどう変わるか",
          "公共施設の更新計画と、将来の借入・返済の見通し(自治体の財政計画)",
          "自分が使うサービス(子育て・介護・医療費助成など)が単年度事業か継続制度か",
          "介護保険料・国民健康保険料など、住民負担の水準",
          "候補が2つに絞れたら比較ツールで4指標と人口・医療を並べたか",
        ]}
      />
      <p style={p}>
        財政の数値が相対的に低い街でも、交付税の仕組みでサービスは
        維持されるのが日本の地方財政です。数値は自治体の評価ではなく、
        「どの型の安定か」を知るための物差しとして使ってください。
      </p>

      <h2 style={h2}>しきい値を緩めると候補はどう増えるか</h2>
      <p style={p}>
        絞り込み例の4条件(人口5万人以上・財政力指数0.8以上・
        経常収支比率90%以下・実質公債費比率10%以下)では
        {fmtInt(filtered.length)}自治体が残りました。財政力指数のしきい値を
        0.6に緩めると{fmtInt(relaxedFinance.length)}自治体、
        経常収支比率を95%以下に緩めると{fmtInt(relaxedBalance.length)}自治体に
        増えます。どの条件が候補を最も絞っているかを見ると、
        自分が重視する「安定」の型が分かります。経常収支比率の条件を
        緩めたときに大きく増えるのは、固定費の割合が高い自治体が
        全国的に多いためで、そのこと自体が財政の評価ではありません。
        条件は
        <Link prefetch={false} href="/data" style={link}>
          CSVデータ
        </Link>
        で変えて試してください。
      </p>
      <p style={p}>
        目的別に読むと、移住先選びでは子育て・介護の支援が続く土台として
        安定B(経常収支比率の余裕)を、出店・自治体営業では事業と契約が
        続く土台として安定A・Cを重く見るのが実務的です。営業先の絞り込みは
        <Link prefetch={false} href="/guides/business-location-sales" style={link}>
          出店・自治体営業の候補を絞る手順
        </Link>
        、移住費用の見積もりは
        <Link prefetch={false} href="/guides/relocation-costs" style={link}>
          移住費用で比べる手順
        </Link>
        と組み合わせてください。
      </p>

      <h2 style={h2}>財政指標から暮らしを決めてよい範囲</h2>

      <h2 style={h2}>反例: 財政力指数が高い街でも、借金の残高が増えている場合がある</h2>
      <p style={p}>
        4つの信号はいずれも決算時点の断面で、借金の残高そのものの増減方向は直接示しません。
        財政力指数が高くても市債残高が増え続けていれば、将来の公債費が経常収支を圧迫する可能性があります。
        逆に指数が中位でも、残高を減らす運営が計画に明示されていれば、行政サービスの持続可能性は読みやすくなります。
        長く住む前提の候補比較では、単年の比率の良し悪しに加えて、中期財政計画や財政運営方針で
        市債残高・基金残高の方向性を確認してください。あわせて、公共施設の更新時期が集中していないかも、
        公共施設等総合管理計画で確かめる範囲です。財政の数字は暮らしやすさそのものではないため、
        最後は住民サービスの具体（子育て・医療費助成・交通支援）に戻して判断してください。
      </p>

      <PrimarySourceQuote
        source="福岡市「財政運営プラン」"
        quote="将来世代へ過度な負担を残さないよう長期的な市債残高の縮減、公債費負担及び将来負担の軽減に取り組みます"
        href="http://www.city.fukuoka.lg.jp/soki/manage/shisei/documents/04zaisei_yomiage.txt"
        reading="市債残高の縮減と将来負担の軽減を計画の取組みとして明示する例です。指標の水準に加えて「残高が減る方向に運営されているか」を財政運営プラン等で確認でき、長く住む前提の候補比較では、単年の比率よりこの方向性の確認が行政サービスの持続可能性の判断に効きます。"
      />

      <EditorialLog
        title="人口5万人以上で、財政4指標の目安をそろって満たす候補を残す"
        premise="前提: 人口5万人以上、財政力指数0.8以上、経常収支比率90%以下、実質公債費比率10%以下の自治体を、編集部がこのページの実データ計算で絞りました。"
        steps={[
          `全国${fmtInt(all.length)}市区町村から開始`,
          `財政力指数に値がある${fmtInt(withFinance.length)}自治体`,
          `4条件をそろって満たす${fmtInt(filtered.length)}自治体`,
          `財政力指数のしきい値を0.6に緩めると${fmtInt(relaxedFinance.length)}自治体`,
        ]}
        finalCandidates={`${examples.map((c) => c.name).join('、')}`}
        checks={["市債・基金残高の方向", "公共施設の更新時期", "住民サービスの具体"]}
      />

      <DecisionTable
        ok={[
          "4指標を並べて、安定A・B・Cのどの型かを掴むこと",
          "しきい値を動かして、候補数の調整と重視する型の確認をすること",
          "財政健全度スコアを入口として、構成指標そのものを見ること",
        ]}
        ng={[
          "財政力指数の高さから、住民サービスが手厚い・暮らしやすいと決めること",
          "経常収支比率の高さから、無駄が多いと決めること(必要なサービスに使っている場合があります)",
          "単年の決算値から、今この瞬間の財政状態を決めること",
        ]}
      />
      <SourceNote>
        財政力指数・経常収支比率・実質公債費比率・地方税割合・教育費は
        総務省「地方財政状況調査」(2022年度決算、財政力指数と
        実質公債費比率は3か年平均)、人口は総務省統計局
        「令和7年国勢調査」(確定値)、納税義務者1人あたり課税対象所得は
        総務省「市町村税課税状況等の調」令和7年度です。
        最新の予算・決算と事業計画は、自治体の公表資料で確認してください。
      </SourceNote>

      <CorrectionBox guideTitle="財政が安定した街を探す手順" />
      <GuideNav current="/guides/stable-finance-towns" />
    </main>
  );
}
