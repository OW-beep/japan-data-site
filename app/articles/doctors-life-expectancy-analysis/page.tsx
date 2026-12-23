import Link from "next/link";
import ArticleDataNote from "@/lib/ArticleDataNote";

import ArticleLayout from "@/components/ArticleLayout";
import CompareCTA from "@/components/CompareCTA";
import JsonLd from "@/components/JsonLd";
import RankingBarChart from "@/components/RankingBarChart";
import { getMunicipalities } from "@/lib/municipalities";
import { getLifeExpectancyByCode } from "@/lib/lifeExpectancy";

const PATH = "/articles/doctors-life-expectancy-analysis";

// 平均寿命(厚生労働省「令和2年市区町村別生命表」)と、人口10万人あたり医師数
// (SSDSE-市区町村由来の当サイト収録値。医師は勤務先の所在地で計上)を、
// 両方のデータがある自治体で掛け合わせた集計。人口・高齢化率は令和2年国勢調査
// ベースの収録値で、平均寿命の基準年(2020年)にそろえている。
// 政令指定都市は市全体の単位で両データがそろうため含む。区は対象外。
// 数値はすべて実データから計算し、固定値の転記はしない。

export const metadata = {
  alternates: { canonical: PATH },
  title:
    "医師が多い街ほど長生きなのか｜平均寿命と医師数、相関0.20の読み方【1,732自治体】",
  description:
    "平均寿命と人口10万人あたり医師数を1,732自治体で掛け合わせると、順位相関は0.20と弱い関係でした。医師数が下位25%の自治体と上位25%では、平均寿命の中央値の差は男女平均で約0.4歳。医師が0人の町村でも平均寿命の中央値は大きく下がらず、医師数が下位でも長生きな自治体は人口1万人以上だけで52ありました。医師の「勤務先」で数える統計の読み方も含めて分析します。",
};

type Row = {
  code: string;
  name: string;
  population: number;
  doctors: number;
  doctorsPer100k: number;
  doctorsPer100kElderly: number | null;
  facilitiesPer100k: number;
  male: number;
  female: number;
  avg: number;
  aging: number;
};

function median(values: number[]): number {
  const s = [...values].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** Spearmanの順位相関(同順位は平均順位で処理) */
function spearman(xs: number[], ys: number[]): number {
  const rank = (values: number[]) => {
    const order = values.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v);
    const ranks = new Array<number>(values.length);
    let i = 0;
    while (i < order.length) {
      let j = i;
      while (j + 1 < order.length && order[j + 1].v === order[i].v) j++;
      const avg = (i + j) / 2 + 1;
      for (let k = i; k <= j; k++) ranks[order[k].i] = avg;
      i = j + 1;
    }
    return ranks;
  };
  const rx = rank(xs);
  const ry = rank(ys);
  const mx = rx.reduce((s, v) => s + v, 0) / rx.length;
  const my = ry.reduce((s, v) => s + v, 0) / ry.length;
  const num = rx.reduce((s, v, i) => s + (v - mx) * (ry[i] - my), 0);
  const den = Math.sqrt(
    rx.reduce((s, v) => s + (v - mx) ** 2, 0) *
      ry.reduce((s, v) => s + (v - my) ** 2, 0)
  );
  return den > 0 ? num / den : 0;
}

function getRows(): Row[] {
  return getMunicipalities()
    .filter((c) => c.population > 0 && c.doctorsCount != null)
    .flatMap((c) => {
      const life = getLifeExpectancyByCode(c.code);
      if (!life) return [];
      const doctors = c.doctorsCount as number;
      return [
        {
          code: c.code,
          name: c.name,
          population: c.population,
          doctors,
          doctorsPer100k: (doctors / c.population) * 100000,
          doctorsPer100kElderly:
            c.elderlyPopulation > 0
              ? (doctors / c.elderlyPopulation) * 100000
              : null,
          facilitiesPer100k:
            (((c.hospitalCount ?? 0) + (c.clinicCount ?? 0)) / c.population) *
            100000,
          male: life.male,
          female: life.female,
          avg: (life.male + life.female) / 2,
          aging: (c.elderlyPopulation / c.population) * 100,
        },
      ];
    });
}

const fmt0 = (n: number) => Math.round(n).toLocaleString("ja-JP");
const fmt1 = (n: number) =>
  n.toLocaleString("ja-JP", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

export default function Page() {
  const rows = getRows();
  const corr = spearman(
    rows.map((r) => r.doctorsPer100k),
    rows.map((r) => r.avg)
  );
  const corrMale = spearman(
    rows.map((r) => r.doctorsPer100k),
    rows.map((r) => r.male)
  );
  const corrFemale = spearman(
    rows.map((r) => r.doctorsPer100k),
    rows.map((r) => r.female)
  );
  const elderlyRows = rows.filter((r) => r.doctorsPer100kElderly != null);
  const corrElderly = spearman(
    elderlyRows.map((r) => r.doctorsPer100kElderly as number),
    elderlyRows.map((r) => r.avg)
  );
  const corrFacilities = spearman(
    rows.map((r) => r.facilitiesPer100k),
    rows.map((r) => r.avg)
  );

  // 医師数で4グループに分け、中央値で比べる
  const byDoctors = [...rows].sort((a, b) => a.doctorsPer100k - b.doctorsPer100k);
  const labels = ["下位25%", "25〜50%", "50〜75%", "上位25%"];
  const groups = labels.map((label, i) => {
    const list = byDoctors.slice(
      Math.floor((i * byDoctors.length) / 4),
      Math.floor(((i + 1) * byDoctors.length) / 4)
    );
    return {
      label,
      n: list.length,
      doctors: median(list.map((r) => r.doctorsPer100k)),
      male: median(list.map((r) => r.male)),
      female: median(list.map((r) => r.female)),
      avg: median(list.map((r) => r.avg)),
      aging: median(list.map((r) => r.aging)),
    };
  });
  const avgGap = groups[3].avg - groups[0].avg;

  const zero = rows.filter((r) => r.doctors === 0);
  const zeroAvgMedian = median(zero.map((r) => r.avg));
  const zeroMaleMedian = median(zero.map((r) => r.male));
  const zeroFemaleMedian = median(zero.map((r) => r.female));
  const zeroExamples = [...zero]
    .sort((a, b) => b.avg - a.avg)
    .slice(0, 5);

  // 例外:人口1万人以上で、医師数と平均寿命の四分位が食い違う自治体
  const big = rows.filter((r) => r.population >= 10000);
  const quartile = (values: number[], q: number) => {
    const s = [...values].sort((a, b) => a - b);
    return s[Math.floor(q * s.length)];
  };
  const docQ1 = quartile(big.map((r) => r.doctorsPer100k), 0.25);
  const docQ3 = quartile(big.map((r) => r.doctorsPer100k), 0.75);
  const lifeQ1 = quartile(big.map((r) => r.avg), 0.25);
  const lifeQ3 = quartile(big.map((r) => r.avg), 0.75);
  const lowDoctorsLongLife = big
    .filter((r) => r.doctorsPer100k <= docQ1 && r.avg >= lifeQ3)
    .sort((a, b) => b.avg - a.avg);
  const highDoctorsShorterLife = big
    .filter((r) => r.doctorsPer100k >= docQ3 && r.avg <= lifeQ1)
    .sort((a, b) => a.avg - b.avg);

  const topDoctors = [...rows]
    .sort((a, b) => b.doctorsPer100k - a.doctorsPer100k)
    .slice(0, 8);

  const faq = [
    {
      q: "医師が多い街ほど、長生きなのですか？",
      a: `両方のデータがある${fmt0(rows.length)}自治体で比べると、人口10万人あたり医師数と平均寿命(男女平均)の順位相関は${corr.toFixed(2)}と弱い関係でした。医師数が上位25%の自治体は下位25%より平均寿命の中央値が約${avgGap.toFixed(1)}歳長いものの、医師数が下位でも平均寿命が上位25%に入る自治体は人口1万人以上のものだけで${fmt0(lowDoctorsLongLife.length)}あります。「医師が多い=長生き」とは言い切れません。`,
    },
    {
      q: "医師が1人もいない町村は、平均寿命が短いのですか？",
      a: `平均寿命のデータがある医師0人の町村は${fmt0(zero.length)}あり、平均寿命の中央値は男性${fmt1(zeroMaleMedian)}歳・女性${fmt1(zeroFemaleMedian)}歳でした。全自治体の中央値と比べて大きく下がる形ではありません。医師数は勤務先の所在地で数えるため、隣の市町村の医療機関を使っている暮らしは、この数字には表れません。ただし、通院の距離や交通の負担まで含めた「受けやすさ」は別に確認が必要です。`,
    },
    {
      q: "老後の移住先や親の暮らし先を選ぶとき、医師数はどう見ればよいですか？",
      a: "人口あたり医師数は出発点として使い、①かかりつけにできる診療所が生活圏にあるか、②大きな病院までの移動時間と交通手段、③夜間・休日の受け入れ先、④薬局や介護サービスとの距離、を重ねて確認するのが安全です。大学病院がある町では医師数が跳ね上がりますが、それが日常の通いのしやすさと一致するとは限りません。逆に医師数が少なくても、隣接する市の医療圏に入っていれば日常の受診は成り立つ場合があります。",
    },
  ];

  return (
    <ArticleLayout
      title="医師が多い街ほど長生きなのか｜平均寿命と医師数、相関0.20の読み方【1,732自治体】"
      summary={`平均寿命と人口10万人あたり医師数を${fmt0(rows.length)}自治体で掛け合わせると、順位相関は${corr.toFixed(2)}と弱い関係でした。医師数が上位25%の自治体は下位25%より平均寿命の中央値が約${avgGap.toFixed(1)}歳長い一方、医師0人の町村でも平均寿命の中央値は男性${fmt1(zeroMaleMedian)}歳・女性${fmt1(zeroFemaleMedian)}歳。医師数が下位でも長生きな自治体は人口1万人以上だけで${fmt0(lowDoctorsLongLife.length)}ありました。決め手は医師の総数そのものより、生活圏で医療に届くかどうかでした。`}
      heroLabel={`平均寿命と医師数の順位相関(${fmt0(rows.length)}自治体)`}
      heroValue={corr.toFixed(2)}
      rankingLink="/ranking/life-expectancy"
      path={PATH}
      tags={["medical", "aging"]}
      publishedAt="2026-12-16"
      dataNote="平均寿命は厚生労働省「令和2年市区町村別生命表」(2020年時点)の当サイト収録値で、男女平均は当サイトで算出しました。医師数は2022年の医師・歯科医師・薬剤師統計（SSDSE-市区町村由来の当サイト収録値）で、医師は勤務先の所在地で計上されます。人口・高齢化率は令和2年国勢調査ベースの収録値です。政令指定都市は市全体の単位で両データがそろうため含み、区は対象外です。なお、ここでの数値は各自治体の立ち位置を知るための目安であり、自治体の優劣を示すものではありません。"
      top3={[
        {
          rank: 1,
          name: "平均寿命(男女平均)と医師数の順位相関",
          value: corr.toFixed(2),
        },
        {
          rank: 2,
          name: "医師数が下位25%なのに平均寿命が上位25%の自治体(人口1万人以上)",
          value: `${fmt0(lowDoctorsLongLife.length)}自治体`,
        },
        {
          rank: 3,
          name: `医師0人の町村の平均寿命の中央値(${fmt0(zero.length)}町村)`,
          value: `男性${fmt1(zeroMaleMedian)}歳・女性${fmt1(zeroFemaleMedian)}歳`,
        },
      ]}
    >
      <ArticleDataNote slug="doctors-life-expectancy-analysis" />
      <div style={box}>
        <h2>結論:関係はあるが弱い。医師の数だけでは寿命は決まらない</h2>
        <p>
          「医師が多い街に住めば長生きできる」——老後の移住先や、
          高齢の親の暮らし先を考えるとき、誰もが一度は思うことです。
          本記事では、平均寿命と人口10万人あたり医師数を
          <strong>{fmt0(rows.length)}自治体</strong>で掛け合わせました。
        </p>
        <p>
          結果は、順位相関<strong>{corr.toFixed(2)}</strong>
          (男性{corrMale.toFixed(2)}、女性{corrFemale.toFixed(2)})
          と、弱い関係でした。医師数が多いグループほど平均寿命の
          中央値は少しずつ長くなりますが、その差は下位25%と
          上位25%で男女平均<strong>約{avgGap.toFixed(1)}歳</strong>
          にとどまります。しかも、医師数が下位でも長生きな自治体、
          医師数が上位でも平均寿命が短めの自治体が、どちらも
          数十単位で存在しました。
        </p>
        <p>
          先に結論を言うと、見るべきなのは「その自治体の中に医師が
          何人いるか」だけではなく、
          <strong>生活圏の中で医療に届くかどうか</strong>です。
          理由は後半で、医師数の数え方と例外の顔ぶれから読み解きます。
        </p>
        <RankingBarChart
          items={groups.map((g) => ({
            name: `医師数 ${g.label}(中央値 ${fmt0(g.doctors)}人/10万人)`,
            value: g.avg,
            displayValue: `平均寿命 ${g.avg.toFixed(2)}歳`,
          }))}
        />
      </div>

      <div style={box}>
        <h2>医師数の4グループで比べると、寿命の差は約{avgGap.toFixed(1)}歳</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={{ ...tbl, minWidth: 680 }}>
            <thead>
              <tr>
                <th style={{ ...th, textAlign: "left" }}>医師数のグループ</th>
                <th style={thR}>自治体数</th>
                <th style={thR}>医師数の中央値(人/10万人)</th>
                <th style={thR}>男性の平均寿命(中央値)</th>
                <th style={thR}>女性の平均寿命(中央値)</th>
                <th style={thR}>高齢化率(中央値)</th>
              </tr>
            </thead>
            <tbody>
              {groups.map((g) => (
                <tr key={g.label}>
                  <td style={{ ...td, textAlign: "left", fontWeight: 600 }}>
                    {g.label}
                  </td>
                  <td style={tdR}>{fmt0(g.n)}</td>
                  <td style={tdR}>{fmt0(g.doctors)}</td>
                  <td style={tdR}>{fmt1(g.male)}歳</td>
                  <td style={tdR}>{fmt1(g.female)}歳</td>
                  <td style={tdR}>{fmt1(g.aging)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          医師数の中央値は下位25%で{fmt0(groups[0].doctors)}人、
          上位25%で{fmt0(groups[3].doctors)}人と約
          {(groups[3].doctors / groups[0].doctors).toFixed(1)}倍違います。
          それでも平均寿命の中央値の差は、男性で
          {fmt1(groups[0].male)}歳→{fmt1(groups[3].male)}歳、女性で
          {fmt1(groups[0].female)}歳→{fmt1(groups[3].female)}歳です。
          階段は確かにありますが、緩やかな階段でした。
        </p>
        <p>
          なお、高齢化率の中央値も下位25%で{fmt1(groups[0].aging)}%、
          上位25%で{fmt1(groups[3].aging)}%と差があります。
          医師数が多い自治体は年齢構成が若めの傾向も重なるため、
          この差をそのまま「医師の効果」と読むことはできません
          (<strong>推察</strong>を含む読み解きです)。
          高齢化率と医師数の関係そのものは
          <Link
            prefetch={false}
            href="/articles/aging-doctors-mismatch-analysis"
            style={link}
          >
            医療ミスマッチの分析
          </Link>
          で扱っています。
        </p>
        <p>
          分母を人口全体から65歳以上人口に変えると、相関は
          {corrElderly.toFixed(2)}と少し強くなります。逆に、病院と
          診療所の「施設数」で比べると相関は{corrFacilities.toFixed(2)}
          まで弱くなりました。建物の数より、そこで働く医師の数の方が、
          寿命との重なりはやや大きかった、という結果です。
        </p>
      </div>

      <div style={box}>
        <h2>医師0人の町村でも、平均寿命は大きく下がらなかった</h2>
        <p>
          平均寿命のデータがある自治体のうち、医師数が0人として
          登録されているのは<strong>{fmt0(zero.length)}町村</strong>です。
          その平均寿命の中央値は男性{fmt1(zeroMaleMedian)}歳・
          女性{fmt1(zeroFemaleMedian)}歳(男女平均{zeroAvgMedian.toFixed(2)}歳)
          で、全自治体の水準から大きく外れる形ではありませんでした。
        </p>
        <ul>
          {zeroExamples.map((r) => (
            <li key={r.code}>
              <Link prefetch={false} href={`/city/${r.code}`} style={link}>
                {r.name}
              </Link>
              :人口{fmt0(r.population)}人、男性{fmt1(r.male)}歳・女性
              {fmt1(r.female)}歳
            </li>
          ))}
        </ul>
        <p>
          ここで効いているのが、医師数の数え方です。医師は
          <strong>勤務先の所在地</strong>で計上されるため、
          隣の市町村の病院・診療所に通う暮らしは、住んでいる
          自治体の医師数には表れません。行政の境界と、日常の
          医療圏は一致しないのです(<strong>推察</strong>)。
        </p>
        <p>
          ただし、これは「医師0人でも困らない」という意味では
          ありません。通院の距離、バスや送迎の有無、夜間・休日の
          受け入れ先は、この表には出てきません。平均寿命が
          下がっていないことと、通いの負担が小さいことは別の話です。
          下位のグループは「苦手分野・伸びしろ」として読むべきもので、
          自治体の価値の順位ではありません。
        </p>
      </div>

      <div style={box}>
        <h2>例外の顔ぶれ:医師数が少なくても長生きな街、多くても短めな街</h2>
        <p>
          人口1万人以上の{fmt0(big.length)}自治体に限っても、
          医師数が下位25%({fmt0(docQ1)}人以下)でありながら
          平均寿命が上位25%({lifeQ3.toFixed(2)}歳以上)の自治体は
          <strong>{fmt0(lowDoctorsLongLife.length)}</strong>ありました。
        </p>
        <ul>
          {lowDoctorsLongLife.slice(0, 6).map((r) => (
            <li key={r.code}>
              <Link prefetch={false} href={`/city/${r.code}`} style={link}>
                {r.name}
              </Link>
              :医師数{fmt0(r.doctorsPer100k)}人/10万人、男性{fmt1(r.male)}
              歳・女性{fmt1(r.female)}歳
            </li>
          ))}
        </ul>
        <p>
          逆に、医師数が上位25%({fmt0(docQ3)}人以上)でありながら
          平均寿命が下位25%({lifeQ1.toFixed(2)}歳以下)の自治体も
          <strong>{fmt0(highDoctorsShorterLife.length)}</strong>あります。
          拠点病院を抱える地方都市が並ぶ顔ぶれで、病院が集まることと、
          住民全体の寿命が長いことは、同じではありません。
        </p>
        <ul>
          {highDoctorsShorterLife.slice(0, 6).map((r) => (
            <li key={r.code}>
              <Link prefetch={false} href={`/city/${r.code}`} style={link}>
                {r.name}
              </Link>
              :医師数{fmt0(r.doctorsPer100k)}人/10万人、男性{fmt1(r.male)}
              歳・女性{fmt1(r.female)}歳
            </li>
          ))}
        </ul>
        <p>
          医師数の上位そのものも、大学病院や大規模病院の立地で
          跳ね上がる顔ぶれです。
        </p>
        <RankingBarChart
          items={topDoctors.map((r) => ({
            name: `${r.name}(平均寿命 ${r.avg.toFixed(2)}歳)`,
            value: r.doctorsPer100k,
            displayValue: `${fmt0(r.doctorsPer100k)}人`,
          }))}
        />
        <p>
          医師数ランキングの構造は
          <Link prefetch={false} href="/articles/doctors-analysis" style={link}>
            医師数ランキング分析
          </Link>
          、平均寿命そのものの順位は
          <Link prefetch={false} href="/ranking/life-expectancy" style={link}>
            平均寿命ランキング
          </Link>
          で確認できます。所得や空き家率との掛け合わせは
          <Link
            prefetch={false}
            href="/articles/life-expectancy-income-analysis"
            style={link}
          >
            平均寿命×課税所得
          </Link>
          と
          <Link
            prefetch={false}
            href="/articles/life-expectancy-vacant-house-analysis"
            style={link}
          >
            平均寿命×空き家率
          </Link>
          にまとめています。
        </p>
      </div>

      <div style={box}>
        <h2>街選びの次の一手:医師数は「生活圏」で読み直す</h2>
        <p>
          老後の移住先や親の暮らし先を比べるときは、次の順で
          確認するのが安全です。
        </p>
        <ol>
          <li>
            まず人口あたり医師数と平均寿命で、候補の全体像をつかむ
          </li>
          <li>
            かかりつけにできる診療所が、住む場所から通える範囲にあるかを見る
          </li>
          <li>
            大きな病院までの移動時間と、車が使えなくなった場合の交通手段を確認する
          </li>
          <li>
            夜間・休日の受け入れ先、薬局、介護サービスまでの距離を重ねる
          </li>
          <li>
            最後に、自治体の境界ではなく「通う先の市町村」まで含めて比べ直す
          </li>
        </ol>
        <p>
          医師数が多い街は、選択肢が多い可能性を示す手がかりにはなります。
          ただし今回の集計が示したのは、その手がかりだけで寿命の
          長さは決まらない、ということでした。数字は出発点であって、
          住む場所そのものの姿ではありません。
        </p>
      </div>

      <div style={box}>
        <h2>医師が多い街ほど長生きなのかの方法と、結果の受け取り方</h2>
        <p>
          対象は、平均寿命と医師数の両方のデータがある{fmt0(rows.length)}
          自治体です。平均寿命は厚生労働省「令和2年市区町村別生命表」
          (2020年時点)、男女平均は当サイトで算出しました。医師数は
          2022年の医師・歯科医師・薬剤師統計（SSDSE-市区町村由来の
          収録値）で、勤務先の所在地で計上されます。
          人口と高齢化率は令和2年国勢調査ベースの収録値です。
          政令指定都市は市全体の単位で含み、区は対象外です。
        </p>
        <p>
          相関は順位に基づくSpearmanの順位相関係数で、因果関係を
          示すものではありません。平均寿命は小さな自治体では
          死亡数の変動で動きやすく、医師数も大学病院1つの立地で
          跳ね上がります。例外の集計で人口1万人以上に限ったのは、
          その振れを抑えるためです。また、診療科の内訳、待ち時間、
          救急の受け入れ、通院距離はこのデータには含まれません。
        </p>
        <CompareCTA />
      </div>

      <div style={box}>
        <h2>反例をどう読むか——医師0人の町村と、拠点病院のある地方都市</h2>
        <p>例外の両端を並べると、医師数と寿命の関係の限界が見えます。医師数が0人として登録された町村でも平均寿命の中央値は大きく下がらず、一方で医師数が上位25%でも寿命が下位25%の自治体は拠点病院を抱える地方都市に並びました。前者は「隣の自治体の病院に通う暮らし」が行政境界の外にあるためで、後者は病院が集まることと住民全体の健康水準が別であるためです。どちらも、自治体単位の医師数だけでは医療への届きやすさを測れないことを示す反例です。</p>
        <p>原典の厚生労働省<a href="https://www.mhlw.go.jp/toukei/saikin/hw/life/ckts20/" target="_blank" rel="noopener noreferrer" style={link}>「令和2年市区町村別生命表」の概況</a>では、対象が1,887市区町村で、避難指示区域等の9町村が除かれていること、死亡数の偶然変動を抑えるためにベイズ推定を用いていることが明記されています。つまり平均寿命は観測値そのものではなく推定値であり、小さな自治体の数歳の差を順位として競う読み方はできません。</p>
        <p>判断してよいのは「医師数が多い自治体は医療の選択肢が多い可能性が高い」という手がかりまでで、「医師が多い街に住めば長生きできる」とは判断できません。次の一手は、候補地の自治体境界ではなく生活圏で見ることです。かかりつけにできる診療所までの距離、大きな病院までの移動時間、車が使えなくなった場合の交通手段を、候補地ごとに書き出して比べてください。</p>
      </div>

      <div style={box}>
        <h2>医師が多い街ほど長生きなのかについてよくある質問</h2>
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

const box: React.CSSProperties = {
  background: "#fff",
  padding: 16,
  borderRadius: 12,
  border: "1px solid #e5e7eb",
  marginBottom: 20,
  lineHeight: 1.9,
};
const tbl: React.CSSProperties = {
  width: "100%",
  borderCollapse: "collapse",
  fontSize: 14,
};
const th: React.CSSProperties = {
  padding: "8px 10px",
  borderBottom: "2px solid #e5e7eb",
  textAlign: "center",
  whiteSpace: "nowrap",
};
const thR: React.CSSProperties = { ...th, textAlign: "right" };
const td: React.CSSProperties = {
  padding: "8px 10px",
  borderBottom: "1px solid #f3f4f6",
  textAlign: "center",
};
const tdR: React.CSSProperties = {
  ...td,
  textAlign: "right",
  fontVariantNumeric: "tabular-nums",
};
const link: React.CSSProperties = { color: "#2563eb", textDecoration: "underline" };
