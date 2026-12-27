import { getCityInsight } from "@/lib/cityInsight";
import { prefWithin } from "@/lib/municipalities";

type Props = {
  city: {
    code: string;
    name: string;
    population: number;
    area?: number | null;
    populationDensity?: number | null;
    agingRate?: number | null;
    birthRate?: number | null;
  };
};

const n = (v: number) => Math.round(v).toLocaleString("ja-JP");
const signed = (v: number, digits = 1) =>
  digits === 0
    ? `${v > 0 ? "+" : ""}${Math.round(v).toLocaleString("ja-JP")}`
    : `${v > 0 ? "+" : ""}${v.toFixed(digits)}`;

/**
 * 自治体ページ冒頭 (v60で再設計)。
 *
 * v57までの問題 (2026-12-23に全自治体で実測):
 *  - 年齢構成の判定が「高齢化率が低く子ども割合が高い=若い」
 *    「高齢化率が高く子ども割合が低い=高齢化」の2型しかなく、
 *    どちらにも当てはまらない400自治体が一律
 *    「全国平均の近くで組み合わさっています」に落ちていた。
 *    そのうち362自治体は高齢化率で3ポイント以上、子ども割合で
 *    1.5ポイント以上、または人口増減で3%以上、全国平均・ゼロから
 *    離れており、文面が実態と合っていなかった。
 *    例: 船橋市 (高齢化率-6.2pt・子ども-0.9pt)、世田谷区 (-8.1pt・±0)、
 *    横浜市 (-3.7pt・-0.1pt、人口全国1位)、飛島村 (+3.8pt・+1.4pt、
 *    財政力指数2.02で全国1位) はすべて「平均の近く」と表示されていた。
 *  - 偏差の大きさを見ないため、+0.01%でも「増えながら若さを保つ」、
 *    高齢化率+0.1ptでも「高齢化も進む」と書いていた。
 *    「減×高齢化」の同一見出しだけで1,045自治体あった。
 *  - 第2段落は県内3位以内かどうかが最優先で、船橋・世田谷・横浜は
 *    密度や規模の突出があっても同じ県内順位の文になっていた。
 *  - 確認事項は全ページ2件固定で、汎用の問いが並んでいた。
 *
 * v60の分岐:
 *  1. 人口増減・高齢化率差・子ども割合差を「大きさの帯」で判定する。
 *     混合型 (高齢者も子どもも割合が低い=15〜64歳が厚い型、
 *     どちらも高い型) を独立した型として扱い、「平均の近く」は
 *     本当に近い自治体 (|高齢化率差|<2pt かつ |子ども差|<0.5pt) だけに使う。
 *  2. 突出指標 (財政力指数・人口規模・人口密度の全国順位) が
 *     極端な自治体は、それを見出しの主語にする。
 *  3. 第2段落は候補にスコアを付け、最も際立つものを1つ選ぶ
 *     (見出しで使った指標は減点し、同じ話を繰り返さない)。
 *  4. 確認事項は強いトリガーがあるときだけ最大1件。なければ出さない。
 * 数値が控えめな分野は「苦手分野・伸びしろ」と書き、低評価の言葉は使わない。
 * H1・タイトル・URLには触れていない (ここはH2以下の本文)。
 */
export default function CitySummary({ city }: Props) {
  const pref = city.name.split(" ")[0];
  const within = prefWithin(pref);
  const cityName = city.name.replace(pref, "").trim();
  const ins = getCityInsight(city.code);

  if (!ins) {
    // 政令市の区・2020年人口0の自治体など、変化を前提にできないページ。
    // ここでも定型の項目列挙はせず、手元の値同士の関係だけを書く。
    const density =
      city.area && city.area > 0 ? city.population / city.area : null;
    return (
      <section style={box}>
        <h2 style={h2}>{cityName}の規模を、面積と並べて読む</h2>
        <p style={p}>
          {pref}の{cityName}には{n(city.population)}人が住んでいます
          （2025年国勢調査）
          {city.area ? (
            <>
              。区域は{city.area.toLocaleString()}㎢で、単純に割ると1㎢あたり
              {density ? n(density) : "—"}人です。この平均は、住んでいる場所の
              混み具合そのものではありません。
              {city.area >= 100
                ? "山林や水面を含む区域では、実際の居住地は平均よりずっと密になります"
                : "区域の中でも場所によって住み方の密度は異なります"}
            </>
          ) : null}
          。
          {city.agingRate != null &&
            `65歳以上の割合は${city.agingRate}%、`}
          {city.birthRate != null &&
            `合計特殊出生率は${city.birthRate}です。`}
          順位表の数字は下の各節で、出典と基準年を添えて示します。
        </p>
      </section>
    );
  }

  const popDiff = ins.pop - ins.pop2020;
  const eldGap = ins.elderlyRate - ins.elderlyNat;
  const eldGapPref = ins.elderlyRate - ins.elderlyPref;
  const chdGap = ins.childRate - ins.childNat;
  const density = ins.density;

  // --- 偏差の大きさの帯 -------------------------------------------------
  // 人口増減: 全自治体の中央値は約-7% (2020→2025年)。0%前後は
  // 「横ばい」、-3%までを「緩やか」とし、符号だけで断定しない。
  const popBand =
    ins.popChangePct >= 3
      ? "strongGrow"
      : ins.popChangePct >= 0.5
        ? "grow"
        : ins.popChangePct > -0.5
          ? "flat"
          : ins.popChangePct > -3
            ? "slowDecline"
            : ins.popChangePct > -8
              ? "decline"
              : "strongDecline";
  const isDecline =
    popBand === "slowDecline" || popBand === "decline" || popBand === "strongDecline";
  const eldLow = eldGap <= -2;
  const eldHigh = eldGap >= 2;
  const chdHigh = chdGap >= 0.5;
  const chdLow = chdGap <= -0.5;

  // 年齢構成の型。混合型を「平均の近く」に落とさないのが要点。
  const agePattern =
    eldLow && chdHigh
      ? "young" // 高齢化率が低く、子ども割合が高い
      : eldLow && chdLow
        ? "workingAge" // どちらも低く、15〜64歳の割合が厚い
        : eldLow
          ? "eldLowOnly" // 高齢化率だけ低い (子どもは平均並み)
          : eldHigh && chdHigh
            ? "highHigh" // 高齢者も子どもも割合が高い
            : eldHigh && chdLow
              ? "older" // 高齢化率が高く、子ども割合が低い
              : eldHigh
                ? "eldHighOnly"
                : chdHigh
                  ? "childHighOnly"
                  : chdLow
                    ? "childLowOnly"
                    : "near"; // 本当に全国平均に近い

  const popHeading: Record<typeof popBand, string> = {
    strongGrow: "人口が大きく増えながら",
    grow: "人口が増えながら",
    flat: "人口はほぼ横ばいで",
    slowDecline: "人口は緩やかに減りながら",
    decline: "人口が減りながら",
    strongDecline: "人口が大きく減りながら",
  };
  const ageHeading: Record<typeof agePattern, string> = {
    young: "若い年齢構成を保っている",
    workingAge: "15〜64歳の割合が厚い",
    eldLowOnly: "高齢化率が全国平均を下回る",
    highHigh: "高齢者も子どもも割合が高い",
    older: "年齢構成の変化が進んでいる",
    eldHighOnly: "高齢化率が全国平均を上回る",
    childHighOnly: "子ども割合が全国平均を上回る",
    childLowOnly: "子ども割合が伸びしろになっている",
    near: "年齢構成は全国平均に近い",
  };

  // --- 突出指標が見出しの主語になる場合 --------------------------------
  // 財政・規模・密度で全国の端にいる自治体は、年齢構成の型より
  // その突出こそが読みどころになる。
  let headingKind: "finance" | "popScale" | "density" | "pattern" = "pattern";
  let heading: string;
  if (
    ins.financeIndex != null &&
    ins.financeRank != null &&
    (ins.financeRank <= 5 || ins.financeIndex >= 1.5)
  ) {
    headingKind = "finance";
    heading = `${cityName}は財政力指数${ins.financeIndex.toFixed(2)}で全国${ins.financeRank}位。人口の動きとは別の顔があります`;
  } else if (ins.popRank === 1) {
    headingKind = "popScale";
    heading =
      popBand === "slowDecline" || popBand === "decline" || popBand === "strongDecline"
        ? `全国で最も人口が多い${cityName}は、緩やかな減少の局面に入っています`
        : `全国で最も人口が多い${cityName}の、人口と年齢構成のいま`;
  } else if (density != null && ins.densityRank != null && ins.densityRank <= 15) {
    headingKind = "density";
    heading = `1㎢に${n(density)}人が暮らす${cityName}は、${ageHeading[agePattern]}街です`;
  } else {
    const ageHead =
      agePattern === "older" && eldGap >= 12
        ? "年齢構成の変化が大きく進んでいる"
        : ageHeading[agePattern];
    heading = `${cityName}は、${popHeading[popBand]}${ageHead}街です`;
  }

  // --- 第1段落: 人口の動き × 年齢構成 (帯と型で文を組み立てる) --------
  const popSentence =
    popBand === "strongGrow" || popBand === "grow"
      ? `${cityName}の人口は${n(ins.pop)}人で、2020年からの5年間に${signed(ins.popChangePct)}%（${signed(popDiff, 0)}人）増えました。`
      : popBand === "flat"
        ? `${cityName}の人口は${n(ins.pop)}人で、2020年からの変化は${signed(ins.popChangePct)}%（${signed(popDiff, 0)}人）とほぼ横ばいです。全国の多くの自治体が減る中では、横ばい自体が一つの立ち位置です。`
        : popBand === "slowDecline"
          ? `${cityName}の人口は${n(ins.pop)}人で、2020年から${signed(ins.popChangePct)}%（${signed(popDiff, 0)}人）と緩やかに減っています。全自治体の中央値が約-7%であることを考えると、減り方は控えめな側です。`
          : `${cityName}の人口は${n(ins.pop)}人で、2020年から${signed(ins.popChangePct)}%（${signed(popDiff, 0)}人）減りました。`;

  const eldWord =
    eldGap <= -5
      ? `全国平均${ins.elderlyNat.toFixed(1)}%を${Math.abs(eldGap).toFixed(1)}ポイント大きく下回ります`
      : eldLow
        ? `全国平均${ins.elderlyNat.toFixed(1)}%を${Math.abs(eldGap).toFixed(1)}ポイント下回ります`
        : eldGap >= 8
          ? `全国平均${ins.elderlyNat.toFixed(1)}%を${eldGap.toFixed(1)}ポイント大きく上回ります`
          : eldHigh
            ? `全国平均${ins.elderlyNat.toFixed(1)}%を${eldGap.toFixed(1)}ポイント上回ります`
            : `全国平均${ins.elderlyNat.toFixed(1)}%に近い水準です`;

  // 15〜64歳の割合は 100 - 高齢化率 - 子ども割合。その全国平均との差は
  // -(eldGap + chdGap) で、workingAge 型では必ずプラスになる。
  const workingGap = -(eldGap + chdGap);
  const ageSentence: Record<typeof agePattern, string> = {
    young: `65歳以上の割合は${ins.elderlyRate.toFixed(1)}%で${eldWord}。15歳未満の割合も${ins.childRate.toFixed(1)}%（全国${ins.childNat.toFixed(1)}%）と高く、年齢構成は若い側に寄っています。この若さが転入によるものか出生によるものかで、続くかどうかは変わります。`,
    workingAge: `65歳以上の割合は${ins.elderlyRate.toFixed(1)}%で${eldWord}。一方で15歳未満の割合は${ins.childRate.toFixed(1)}%と全国${ins.childNat.toFixed(1)}%を${Math.abs(chdGap).toFixed(1)}ポイント下回るため、15〜64歳の割合は全国平均より約${workingGap.toFixed(1)}ポイント厚くなっています。働く世代が厚いことは強みですが、子ども割合の側は苦手分野・伸びしろとして読むのが正確です。`,
    eldLowOnly: `65歳以上の割合は${ins.elderlyRate.toFixed(1)}%で${eldWord}。15歳未満の割合は${ins.childRate.toFixed(1)}%で、全国${ins.childNat.toFixed(1)}%とほぼ同じです。「若い街」と一言でまとめるより、高齢化率の低さと子ども割合の平均並みを分けて見る方が実態に合います。`,
    highHigh: `65歳以上の割合は${ins.elderlyRate.toFixed(1)}%で${eldWord}。ところが15歳未満の割合も${ins.childRate.toFixed(1)}%と全国${ins.childNat.toFixed(1)}%を${chdGap.toFixed(1)}ポイント上回っています。高齢者と子どもの両方の割合が高い分、15〜64歳の割合は全国平均より約${Math.abs(workingGap).toFixed(1)}ポイント薄く、保育と介護の受け皿を同時に考える必要がある組み合わせです。`,
    older: `65歳以上の割合は${ins.elderlyRate.toFixed(1)}%で${eldWord}。15歳未満の割合は${ins.childRate.toFixed(1)}%（全国${ins.childNat.toFixed(1)}%）です。数字の次に見るべきは、医療・介護・移動の受け皿を公式計画がこの年齢構成に合わせてどう置いているかです。`,
    eldHighOnly: `65歳以上の割合は${ins.elderlyRate.toFixed(1)}%で${eldWord}。15歳未満の割合は${ins.childRate.toFixed(1)}%で全国${ins.childNat.toFixed(1)}%とほぼ同じ水準です。高齢化の進み方と子どもの割合は別々に動いており、片方だけでは街の姿を言い切れません。`,
    childHighOnly: `65歳以上の割合は${ins.elderlyRate.toFixed(1)}%で${eldWord}。15歳未満の割合は${ins.childRate.toFixed(1)}%と全国${ins.childNat.toFixed(1)}%を${chdGap.toFixed(1)}ポイント上回り、子どもの多さが年齢構成の特徴になっています。`,
    childLowOnly: `65歳以上の割合は${ins.elderlyRate.toFixed(1)}%で${eldWord}。15歳未満の割合は${ins.childRate.toFixed(1)}%と全国${ins.childNat.toFixed(1)}%を${Math.abs(chdGap).toFixed(1)}ポイント下回っており、子ども割合の側が苦手分野・伸びしろです。`,
    near: `65歳以上の割合${ins.elderlyRate.toFixed(1)}%と15歳未満の割合${ins.childRate.toFixed(1)}%は、どちらも全国平均（${ins.elderlyNat.toFixed(1)}%・${ins.childNat.toFixed(1)}%）に近い水準です。平均に近い自治体ほど、順位の上下ではなく、どの指標がわずかにどちらへ寄っているかが個性になります。`,
  };
  const first = popSentence + ageSentence[agePattern];

  // --- 第2段落: 最も際立つものを1つだけ選ぶ ---------------------------
  // 候補にスコアを付け、見出しで使った指標は減点して重複を避ける。
  type Cand = { kind: string; score: number; text: string };
  const cands: Cand[] = [];
  if (ins.financeIndex != null && ins.financeRank != null) {
    if (ins.financeRank <= 30 || ins.financeIndex >= 1) {
      cands.push({
        kind: "finance",
        score: ins.financeRank <= 30 ? 92 - ins.financeRank / 3 : 66,
        text: `財政の面では、財政力指数が${ins.financeIndex.toFixed(2)}で、指数のある${n(ins.financeCount)}団体中${ins.financeRank}位です。1.0を超えると普通交付税に頼らない水準ですが、それは収入の強さの話で、支出の余裕や将来の更新費用とは別です。${isDecline ? "人口が減る局面でこの財政の強さをどう使うかが、この自治体の読みどころになります。" : "経常収支比率とあわせて下の財政の節で確認してください。"}`,
      });
    } else if (ins.financeIndex < 0.35) {
      cands.push({
        kind: "finance",
        score: 44,
        text: `財政力指数は${ins.financeIndex.toFixed(2)}（${n(ins.financeCount)}団体中${ins.financeRank}位）で、交付税に支えられる形の財政です。これは自治体の評価ではなく、公共施設の更新やサービスの維持をどう計画しているかを見るための前提条件として読んでください。`,
      });
    }
  }
  if (density != null && ins.densityRank != null && (ins.densityRank <= 60 || density >= 3000)) {
    cands.push({
      kind: "density",
      score: ins.densityRank <= 60 ? 90 - ins.densityRank / 4 : 60,
      text:
        city.area != null && city.area >= 100
          ? `住まい方の密度も特徴です。人口密度は1㎢あたり${n(density)}人（全国${ins.densityRank}位）で、区域全体の平均としてはかなり密な側に入ります。ただしこれは山林・水面を含む平均なので、駅前と郊外では体感が大きく違います。面積${city.area.toLocaleString()}㎢のどこに人が集まっているかは、下の地図とあわせて読んでください。`
          : `住まい方の密度も特徴です。人口密度は1㎢あたり${n(density)}人（全国${ins.densityRank}位）で、区域全体の平均としてはかなり密な側に入ります。ただしこれは区域全体の平均なので、場所によって体感は異なります。面積${city.area?.toLocaleString()}㎢のどこに人が集まっているかは、下の地図とあわせて読んでください。`,
    });
  }
  if (density != null && density <= 150) {
    cands.push({
      kind: "density",
      score: density <= 50 ? 58 : 36,
      text:
        city.area != null && city.area >= 100
          ? `面積${city.area.toLocaleString()}㎢に対して人口密度は1㎢あたり${n(density)}人です。広い区域に人が散らばる形なので、役所・医療機関・買い物先までの距離は、住む場所ごとに大きく変わります。平均の密度より、集落の位置と移動手段が暮らしを決めます。`
          : `面積${city.area?.toLocaleString()}㎢に対して人口密度は1㎢あたり${n(density)}人と、密度は控えめな側です。役所・医療機関・買い物先までの距離や移動手段は、住む場所ごとに確認したい点です。平均の密度だけでなく、日常の移動のしやすさとあわせて読んでください。`,
    });
  }
  if (ins.popRank <= 30) {
    cands.push({
      kind: "popScale",
      score: 82 - ins.popRank / 3,
      text: `規模の面では全国${n(ins.total)}市区町村中${ins.popRank}位、${pref}内では${ins.prefCount}市区町村中${ins.popRankInPref}位です。この規模では、増減率が小さく見えても人数の動きは大きく、地区ごとの差を分けて見ないと全体像を読み違えます。`,
    });
  }
  if (ins.popRankInPref <= 3 && ins.popRank > 30) {
    cands.push({
      kind: "prefHeavy",
      score: 52,
      text: `${pref}の中では${ins.prefCount}市区町村中${ins.popRankInPref}位の規模で、${pref}の人口の動きを左右する側の自治体です。全国では${n(ins.total)}市区町村中${ins.popRank}位。高齢化率は${pref}平均${ins.elderlyPref.toFixed(1)}%と比べて${Math.abs(eldGapPref).toFixed(1)}ポイント${eldGapPref >= 0 ? "高く" : "低く"}、${pref}全体の姿とこの街の姿は同じではありません。`,
    });
  }
  if (Math.abs(eldGapPref) >= 5) {
    cands.push({
      kind: "prefGap",
      score: 48,
      text: `${pref}の中での立ち位置も、全国平均との差とは別の顔を見せます。高齢化率${ins.elderlyRate.toFixed(1)}%は${pref}平均${ins.elderlyPref.toFixed(1)}%に対して${Math.abs(eldGapPref).toFixed(1)}ポイント${eldGapPref >= 0 ? "高く" : "低い"}水準で、全国${n(ins.total)}市区町村中${ins.popRank}位・${pref}内${ins.popRankInPref}位という規模とあわせて読むと、${within}での役割が見えてきます。`,
    });
  }
  const second =
    cands
      .map((c) => ({
        ...c,
        // 見出しで主語にした指標の説明を第2段落で繰り返さない
        // (財政だけは、見出しの順位に対する中身の説明として残す)
        score: c.kind === headingKind && c.kind !== "finance" ? c.score - 40 : c.score,
      }))
      .sort((a, b) => b.score - a.score)[0]?.text ??
    `全国では${n(ins.total)}市区町村中${ins.popRank}位、${pref}内では${ins.prefCount}市区町村中${ins.popRankInPref}位の規模です。高齢化率は${pref}平均${ins.elderlyPref.toFixed(1)}%に対して${Math.abs(eldGapPref).toFixed(1)}ポイント${eldGapPref >= 0 ? "高い" : "低い"}水準です。`;

  // --- 確認事項: 強いトリガーがあるときだけ最大1件 --------------------
  // 全ページ固定のチェック項目は置かない。偏差が小さい自治体では
  // 項目自体を出さず、汎用の問いでの量産感を避ける。
  const elderlyCount = Math.round((ins.pop * ins.elderlyRate) / 100);
  const triggers: { score: number; text: string }[] = [];
  if (agePattern === "highHigh")
    triggers.push({
      score: 80,
      text: "高齢者と子どもの両方の割合が高い中で、保育と介護の受け皿をどう両立させているか（公式計画の量の見込み）",
    });
  if (agePattern === "workingAge" && chdGap <= -0.8)
    triggers.push({
      score: 70,
      text: "働く世代が厚い一方で子ども割合は全国を下回ります。子育て世帯が住み続ける条件（保育・住まい・通勤）がそろっているか",
    });
  if (density != null && density >= 10000 && eldLow)
    triggers.push({
      score: 75,
      text: `高齢化率は低くても、65歳以上は約${n(elderlyCount)}人います。割合ではなく実人数に対して、医療・介護の受け皿が足りているか`,
    });
  if (ins.popRank <= 5 && isDecline)
    triggers.push({
      score: 78,
      text: `増減率${signed(ins.popChangePct)}%でも人数では${signed(popDiff, 0)}人の動きです。区・地区ごとに、減っている場所と増えている場所が分かれていないか`,
    });
  if (ins.popChangePct >= 3)
    triggers.push({
      score: 72,
      text: "増えた受け皿がどの地区の住宅開発か、保育・学校の定員が追いついているか",
    });
  if (ins.popChangePct <= -12)
    triggers.push({
      score: 72,
      text: "学校・公共施設の統廃合や路線バスの再編が、公式計画にどう位置付けられているか",
    });
  if (eldGap >= 12 && agePattern !== "highHigh")
    triggers.push({
      score: 68,
      text: "介護・医療の受け皿と、免許を返納した後の移動手段が、この年齢構成に合わせて計画されているか",
    });
  if (ins.financeIndex != null && ins.financeIndex < 0.3)
    triggers.push({
      score: 60,
      text: "交付税に支えられる財政で、公共施設の更新計画はどう置かれているか",
    });
  if (density != null && density <= 50)
    triggers.push({
      score: 62,
      text: "住む場所ごとの移動手段と、通院先までの実際の移動時間",
    });
  const question = triggers.sort((a, b) => b.score - a.score)[0]?.text;

  return (
    <section style={box}>
      <h2 style={h2}>{heading}</h2>
      <p style={p}>{first}</p>
      <p style={p}>{second}</p>
      {question && (
        <div style={{ marginTop: 24, background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 14, padding: 20 }}>
          <h3 style={{ fontSize: 18, margin: "0 0 10px" }}>
            {cityName}の数字から生まれる確認事項
          </h3>
          <ul style={{ lineHeight: 2, paddingLeft: 22, margin: 0, color: "#374151" }}>
            <li>{question}</li>
          </ul>
        </div>
      )}
      <p style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.9, marginTop: 16 }}>
        人口・年齢構成は{ins.label}、財政力指数は決算に基づきます。
        出典と基準年は各節に添えています。数値が控えめな分野は
        苦手分野・伸びしろとして読み、自治体の評価には使いません。
      </p>
    </section>
  );
}

const box = {
  background: "#ffffff",
  border: "1px solid #e5e7eb",
  borderRadius: 18,
  padding: 34,
  marginBottom: 40,
} as const;
const h2 = { fontSize: 28, fontWeight: 800, marginBottom: 18, lineHeight: 1.5 } as const;
const p = { lineHeight: 2, fontSize: 17, color: "#374151", marginTop: 14 } as const;
