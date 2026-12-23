import type { Metadata } from "next";
import Link from "next/link";
import { getMunicipalities2025 } from "@/lib/city2025";
import { getTax } from "@/lib/taxableIncome";
import {
  wrap, h1, h2, h3, p, ul, ol, link, card, noteBox,
  tableWrap, table, th, td, GuideNav, Checklist, DecisionTable, SourceNote, EditorialLog, PrimarySourceQuote, CorrectionBox,
  fmtInt, fmt1,
} from "../shared";

export const metadata: Metadata = {
  alternates: { canonical: "/guides/transport-car-dependence" },
  title: "交通で比べる手順｜鉄道・バス・車依存度の見極め方",
  description:
    "鉄道・バスの本数データがない当サイトで、軽自動車の保有水準・昼夜間人口比率・人口密度という代理指標から車依存度の当たりを付け、時刻表と実際の移動で確かめる手順。代理指標で判断してよい範囲も分けます。",
};

export default function Page() {
  const all = getMunicipalities2025();
  const keiPer1k = (c: (typeof all)[number]) => {
    const t = getTax(c.code);
    return t && c.population > 0 ? (t.kei / c.population) * 1000 : null;
  };
  const daytimeRatio = (c: (typeof all)[number]) =>
    c.daytimePopulation != null && c.nighttimePopulation
      ? (c.daytimePopulation / c.nighttimePopulation) * 100
      : null;
  const isTokyoWard = (c: (typeof all)[number]) =>
    c.name.startsWith("東京都 ") && c.name.endsWith("区");
  const median = (values: number[]) => {
    const s = [...values].sort((a, b) => a - b);
    return s[Math.floor(s.length / 2)];
  };
  const medianKei = median(
    all.map(keiPer1k).filter((v): v is number => v != null)
  );
  // 人口規模別の軽自動車保有水準(中央値)
  const tiers = [
    { label: "1万人未満", lo: 0, hi: 10000 },
    { label: "1万〜3万人", lo: 10000, hi: 30000 },
    { label: "3万〜10万人", lo: 30000, hi: 100000 },
    { label: "10万〜30万人", lo: 100000, hi: 300000 },
    { label: "30万人以上", lo: 300000, hi: Number.POSITIVE_INFINITY },
  ].map((t) => {
    const rows = all
      .filter((c) => c.population >= t.lo && c.population < t.hi)
      .map(keiPer1k)
      .filter((v): v is number => v != null);
    return { ...t, count: rows.length, median: median(rows) };
  });

  // 絞り込み例(実データで計算): 人口規模→軽自動車の保有水準→昼夜間人口比率
  const step1 = all.filter(
    (c) => c.population >= 50000 && c.population <= 300000 && !isTokyoWard(c)
  );
  const step2 = step1.filter((c) => (keiPer1k(c) ?? 999) <= 45);
  const step3 = step2.filter((c) => (daytimeRatio(c) ?? 0) >= 95);
  const examples = [...step3]
    .sort((a, b) => (keiPer1k(a) ?? 0) - (keiPer1k(b) ?? 0))
    .slice(0, 10);

  return (
    <main style={wrap}>
      <h1 style={h1}>交通で比べる手順</h1>
      <p style={p}>
        最初に断っておくと、当サイトには鉄道・バスの本数や駅までの距離の
        データがありません。交通の便そのものは統計では比べられません。
        代わりに使えるのが、車依存度の代理指標です。軽自動車の保有水準、
        昼夜間人口比率、人口密度から「車なしで暮らせる街か」の当たりを付け、
        最後は時刻表と実際の移動で確かめる。このガイドはその手順と、
        代理指標で判断してよい範囲を示します。
      </p>

      <h2 style={h2}>まず自分の移動を書き出す</h2>
      <ul style={ul}>
        <li>通勤・通学: 毎日使う経路。所要時間と本数が生活を決めます</li>
        <li>買い物・通院: 週数回の移動。車なしなら徒歩・バスの範囲が条件になります</li>
        <li>子どもの送迎・習い事: 時間帯が固定され、代替手段が少ない移動です</li>
        <li>将来の免許返納: 今は運転できても、返納後の生活が成り立つか</li>
      </ul>
      <p style={p}>
        車を持つ前提かどうかで、見るべき指標も費用の見積もりも変わります。
        車の維持費は
        <Link prefetch={false} href="/guides/relocation-costs" style={link}>
          移住費用で比べる手順
        </Link>
        の毎月の費用に含めてください。
      </p>

      <h2 style={h2}>代理指標3つで車依存度の当たりを付ける</h2>
      <h3 style={h3}>代理指標1: 軽自動車の保有水準</h3>
      <p style={p}>
        軽自動車ランキング
        のもとになる台数は、総務省「市町村税課税状況等の調」による
        軽自動車(四輪・乗用・自家用)の台数です。人口1,000人あたりに
        換算した全国中央値は約{fmtInt(medianKei)}台です。
        保有水準が高い街は、車が生活の前提になっている可能性が高く、
        低い街は公共交通や徒歩で暮らす人が多い可能性があります。
        ただし普通自動車は含まれないため、大都市では実態より低く出ますし、
        世帯構成(単身世帯の多さ)でも変わります。
      </p>
      <div style={tableWrap}>
        <table style={table}>
          <thead>
            <tr>
              <th style={th}>人口規模</th>
              <th style={th}>自治体数</th>
              <th style={th}>軽自動車/人口1,000人(中央値)</th>
            </tr>
          </thead>
          <tbody>
            {tiers.map((t) => (
              <tr key={t.label}>
                <td style={td}>{t.label}</td>
                <td style={td}>{fmtInt(t.count)}自治体</td>
                <td style={td}>{fmt1(t.median)}台</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p style={p}>
        人口規模が大きいほど保有水準は低くなります。候補を比べるときは、
        全国の中央値ではなく、同じ人口規模の中での位置で見てください。
        同規模で保有水準が際立って低い街は、公共交通の受け皿がある
        可能性を調べる価値があります。
      </p>
      <h3 style={h3}>代理指標2: 昼夜間人口比率</h3>
      <p style={p}>
        <Link prefetch={false} href="/ranking/daytime-ratio" style={link}>
          昼夜間人口比率
        </Link>
        が100前後なら、住む人が地元で働き・学ぶ街、大きく下回るなら
        外へ通う人の多い住宅地です。外へ通う街では、通勤手段が
        鉄道か車かで生活が大きく変わります。比率だけでは手段は
        分からないため、時刻表の確認と組み合わせます。
      </p>
      <h3 style={h3}>代理指標3: 人口密度と可住地人口密度</h3>
      <p style={p}>
        <Link prefetch={false} href="/ranking/density" style={link}>
          人口密度
        </Link>
        は山林を含む総面積で割るため、山の多い自治体では低く出ます。
        実際に住んでいる場所の密度に近いのは
        可住地人口密度
        です。密度が高い街ほど、徒歩圏に店や駅が集まりやすく、
        バスの運行も成り立ちやすい傾向があります。ただし密度は
        自治体全体の平均で、住む地区の条件とは別です。
      </p>

      <h2 style={h2}>車なし候補を数値で残す</h2>
      <div style={card}>
        <strong>絞り込み例(このページの実データ計算)</strong>
        <ol style={{ ...ol, marginBottom: 0 }}>
          <li>全国{fmtInt(all.length)}市区町村</li>
          <li>
            人口5万〜30万人で東京特別区を除くと{fmtInt(step1.length)}自治体
          </li>
          <li>
            軽自動車が人口1,000人あたり45台以下
            (人口10万〜30万人規模の中央値に近い水準)に絞ると{fmtInt(step2.length)}自治体
          </li>
          <li>昼夜間人口比率95%以上に絞ると{fmtInt(step3.length)}自治体</li>
        </ol>
        <p style={{ ...p, marginBottom: 0 }}>
          車依存度が相対的に低そうな候補は{fmtInt(step3.length)}自治体まで
          絞れます。ここから先は代理指標ではなく、時刻表と現地の移動で
          確かめる段階です。
        </p>
      </div>
      <p style={p}>
        条件を満たす{fmtInt(step3.length)}自治体のうち、軽自動車の
        保有水準が低い順の10自治体です。
      </p>
      <div style={tableWrap}>
        <table style={table}>
          <thead>
            <tr>
              <th style={th}>自治体</th>
              <th style={th}>人口(2025年)</th>
              <th style={th}>軽自動車/人口1,000人</th>
              <th style={th}>昼夜間人口比率</th>
              <th style={th}>人口密度(人/km²)</th>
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
                <td style={td}>{fmt1(keiPer1k(c) ?? 0)}台</td>
                <td style={td}>{fmt1(daytimeRatio(c) ?? 0)}</td>
                <td style={td}>{fmtInt(c.populationDensity ?? 0)}人</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p style={p}>
        首都圏と大阪近郊の住宅都市が並びます。鉄道網の厚い地域では
        軽自動車の保有水準が低く出る、という代理指標の性質が表れています。
        逆に、保有水準が高い街でも、住む地区が駅前なら車なしで暮らせる
        場合があります。自治体単位の代理指標は、地区単位の条件を
        代替しません。
      </p>
      <div style={noteBox}>
        <strong>交通事故データの扱い:</strong>
        交通事故率ランキング
        は警察庁のオープンデータを自治体単位に集計したものですが、
        事故件数は交通量の多さにも左右されます。交通の安全を
        自治体の順位で判断せず、住む地区の道路状況と通学路を
        現地で確認してください。
      </div>

      <EditorialLog
        title="車なしで暮らせる可能性のある街を代理指標で残す"
        premise="前提: 人口5万〜30万人(東京特別区を除く)、人口1,000人あたり軽自動車45台以下、昼夜間人口比率95%以上を、運営者がこのページの実データ計算で重ねました。鉄道・バスの本数データはないため、これは当たり付けの記録です。"
        steps={[
          `全国${fmtInt(all.length)}市区町村から開始`,
          `人口5万〜30万人で${fmtInt(step1.length)}自治体`,
          `軽自動車45台/1,000人以下で${fmtInt(step2.length)}自治体`,
          `昼夜間人口比率95%以上で${fmtInt(step3.length)}自治体`,
        ]}
        finalCandidates={`${examples.map((c) => c.name).join('、')}`}
        checks={["駅・バス停までの距離と本数", "平日と休日の時刻表", "実際に歩く・乗る移動時間"]}
      />
      <h2 style={h2}>時刻表と実移動で答え合わせする</h2>
      <Checklist
        items={[
          "通勤・通学経路の所要時間と本数を、平日朝の時間帯の時刻表で確認したか",
          "最寄り駅・バス停から住む予定の住所まで、実際に歩いたか(坂道・夜の明るさを含む)",
          "買い物・通院・子どもの送迎を、車なしの手段でまかなえるか",
          "バスは自治体の運行か事業者の運行か、減便・廃止の計画が公表されていないか",
          "車を持つ前提なら、駐車場代と維持費を毎月の費用に含めたか",
          "免許返納後の生活(買い物・通院の手段)が成り立つか",
          "冬期の積雪・凍結で、移動手段がどう変わるか",
          "候補が2つに絞れたら比較ツールで人口・密度・昼夜間人口比率を並べたか",
        ]}
      />
      <p style={p}>
        候補の比較には
        <Link prefetch={false} href="/compare" style={link}>
          自治体比較ツール
        </Link>
        を、老後の移動手段まで含めた確認には
        <Link prefetch={false} href="/guides/elderly-healthcare" style={link}>
          老後の医療体制で比べる手順
        </Link>
        をあわせて使ってください。
      </p>

      <h2 style={h2}>代理指標で判断してよい範囲</h2>

      <h2 style={h2}>反例: いまバスが走っている街でも、10年後は同じとは限らない</h2>
      <p style={p}>
        時刻表は現在の断面です。運転手不足を背景に、路線バスの減便・廃止やデマンド交通への転換は
        大都市でも地方でも進んでいます。代理指標で当たりを付け、時刻表で答え合わせした候補については、
        最後に自治体の地域公共交通計画で、その路線や交通モードが将来どう位置付けられているかを確認してください。
        特に免許返納後の生活を前提にする場合は、現在の本数より計画上の将来像の方が決定的に効きます。
        逆に、計画で基幹路線として維持が明示されている候補は、本数が少なくても見通しが立てやすくなります。
        通院・買い物の移動は平日昼間だけでなく、夜間・休日の便まで含めて実際に乗って確かめることが、
        代理指標の当たり外れを最後に修正する手順です。
      </p>

      <PrimarySourceQuote
        source="札幌市「札幌市地域公共交通計画」"
        quote="特に路線バスにおいては、全国的に深刻化する運転手不足も相まって、需要・供給の両面で将来的にネットワークの維持が困難になることが懸念されており"
        href="https://www.city.sapporo.jp/s363/182812.html"
        reading="大都市の札幌市ですら、運転手不足によるネットワーク維持の困難を計画策定の前提に置いています。候補地では現在の本数だけでなく、地域公共交通計画で路線再編・減便・デマンド交通への転換がどう位置付けられているかを確認すべきだという根拠になります。将来の免許返納後の生活設計では、この将来見通しの確認が決定的に効きます。"
      />

      <DecisionTable
        ok={[
          "同規模の自治体同士で、車依存度の当たりを付けて候補を絞ること",
          "保有水準が際立って低い街を、公共交通の確認対象として優先すること",
          "昼夜間人口比率で、通勤手段の確認が必要な街を見分けること",
        ]}
        ng={[
          "軽自動車の保有水準から、鉄道・バスの便が良いと決めること",
          "自治体全体の密度から、住む地区が徒歩圏で暮らせると決めること",
          "交通事故率の順位から、交通の安全を判断すること",
        ]}
      />
      <SourceNote>
        人口は総務省統計局「令和7年国勢調査」(確定値)、軽自動車台数は総務省
        「市町村税課税状況等の調」令和7年度(四輪・乗用・自家用)、
        昼間・夜間人口は「令和2年国勢調査」従業地・通学地集計(2020年)、
        人口密度は2025年人口と国土地理院の面積から算出しています。
        鉄道・バスの本数や駅までの距離は当サイトの統計に含まれないため、
        時刻表と現地で確認してください。
      </SourceNote>

      <CorrectionBox guideTitle="交通で比べる手順" />
      <GuideNav current="/guides/transport-car-dependence" />
    </main>
  );
}
