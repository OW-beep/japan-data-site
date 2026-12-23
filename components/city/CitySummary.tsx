import { getCityInsight } from "@/lib/cityInsight";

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
 * 自治体ページ冒頭 (v57)。
 *
 * 旧版は全ページ同じ順序で「○○は△△に位置する自治体です。人口は…。
 * 面積は…。高齢化率は…。このページで分かること」と並べていた。
 * 値だけ差し替えた文は、自治体が変わっても読みどころが変わらない。
 *
 * 新版は、その自治体で最も外れている組み合わせを先に置く:
 *  - 人口の動きと年齢構成が同じ向きか、逆向きか
 *  - 県内での重み (県内順位) と全国順位のどちらが際立つか
 *  - 密度が示す住まい方 (市域全体に広がるのか、限られた土地に集まるのか)
 * 見出し・段落の順序・最後に残す問いまで、組み合わせで切り替える。
 * 数値が控えめな分野に低評価の言葉は使わない。
 */
export default function CitySummary({ city }: Props) {
  const pref = city.name.split(" ")[0];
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
              混み具合そのものではありません。山林や水面を含む区域では、
              実際の居住地は平均よりずっと密になります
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
  const growing = ins.popChangePct >= 0;
  const younger = eldGap < 0 && chdGap >= 0;
  const older = eldGap > 0 && chdGap < 0;
  // 県内での重み: 県内上位3位以内なら「県を引っ張る側」、そうでなければ全国順位を主にする
  const prefHeavy = ins.popRankInPref <= 3;
  const density = ins.density;

  // 見出しは組み合わせで変える (同じ見出しを177ページに並べない)
  const heading = growing && younger
    ? `${cityName}は、増えながら若さを保っている側の街です`
    : growing && older
      ? `${cityName}は、増えているのに高齢化も進む街です`
      : !growing && younger
        ? `${cityName}は、減りながらも年齢構成は若い側の街です`
        : !growing && older
          ? `${cityName}は、人口と年齢構成の両方に変化が出ている街です`
          : `${cityName}の数字は、全国平均の近くで組み合わさっています`;

  // 第1段落: 人口の動き × 年齢構成。向きの組み合わせで文の骨格を変える
  const first = growing && younger
    ? `${cityName}の人口は${n(ins.pop)}人で、2020年からの5年間に${signed(ins.popChangePct)}%（${signed(popDiff, 0)}人）増えました。増えた街は高齢化も進みがちですが、ここは65歳以上の割合が${ins.elderlyRate.toFixed(1)}%と全国平均${ins.elderlyNat.toFixed(1)}%を${Math.abs(eldGap).toFixed(1)}ポイント下回り、15歳未満の割合も${ins.childRate.toFixed(1)}%（全国${ins.childNat.toFixed(1)}%）です。転入で増えたのか、出生で増えたのかで、この若さが続くかどうかは変わります。`
    : growing && older
      ? `人口だけ見ると${cityName}は増えている側です。${n(ins.pop)}人、2020年から${signed(ins.popChangePct)}%（${signed(popDiff, 0)}人）です。ところが65歳以上の割合は${ins.elderlyRate.toFixed(1)}%で全国平均を${eldGap.toFixed(1)}ポイント上回り、15歳未満は${ins.childRate.toFixed(1)}%にとどまります。増えたのがどの年代かを確認しないと、「増えている街」という一言では実態を読み違えます。`
      : !growing && younger
        ? `${cityName}の人口は${n(ins.pop)}人で、2020年から${signed(ins.popChangePct)}%（${signed(popDiff, 0)}人）減りました。それでも年齢構成は全国より若い側にあります。65歳以上は${ins.elderlyRate.toFixed(1)}%（全国平均より${Math.abs(eldGap).toFixed(1)}ポイント低い）、15歳未満は${ins.childRate.toFixed(1)}%です。減っているのに若い、という組み合わせは、若い世代が残りながら総数が絞られている可能性を示します。`
        : !growing && older
          ? `${cityName}では、人口の減少と年齢構成の変化が同じ方向に進んでいます。人口は${n(ins.pop)}人で2020年から${signed(ins.popChangePct)}%（${signed(popDiff, 0)}人）、65歳以上の割合は${ins.elderlyRate.toFixed(1)}%と全国平均を${eldGap.toFixed(1)}ポイント上回り、15歳未満は${ins.childRate.toFixed(1)}%です。数字の次に見るべきは、医療・介護・移動の受け皿を公式計画がどう置いているかです。`
          : `${cityName}の人口は${n(ins.pop)}人、2020年からの変化は${signed(ins.popChangePct)}%です。65歳以上の割合${ins.elderlyRate.toFixed(1)}%と15歳未満の割合${ins.childRate.toFixed(1)}%は、どちらも全国平均（${ins.elderlyNat.toFixed(1)}%・${ins.childNat.toFixed(1)}%）から大きくは離れていません。平均に近い街ほど、順位の上下ではなく「どの指標がわずかに寄っているか」が個性になります。`;

  // 第2段落: 県内での重みか、密度か、財政か — 際立つものを1つ選ぶ
  const second = prefHeavy
    ? `${pref}の中では${ins.prefCount}市区町村中${ins.popRankInPref}位の規模で、県の人口の動きを左右する側の自治体です。全国では${n(ins.total)}市区町村中${ins.popRank}位。高齢化率は${pref}平均${ins.elderlyPref.toFixed(1)}%と比べて${Math.abs(eldGapPref).toFixed(1)}ポイント${eldGapPref >= 0 ? "高く" : "低く"}、県全体の姿とこの街の姿は同じではありません。`
    : density != null && density >= 3000
      ? `住まい方の密度も特徴です。人口密度は1㎢あたり${n(density)}人（全国${ins.densityRank}位）で、区域全体の平均としてはかなり密な側に入ります。ただしこれは山林・水面を含む平均なので、駅前と郊外では体感が大きく違います。面積${city.area?.toLocaleString()}㎢のどこに人が集まっているかは、下の地図とあわせて読んでください。`
      : density != null && density <= 150
        ? `面積${city.area?.toLocaleString()}㎢に対して人口密度は1㎢あたり${n(density)}人です。広い区域に人が散らばる形なので、役所・病院・買い物先までの距離は、住む場所ごとに大きく変わります。平均の密度より、集落の位置と移動手段が暮らしを決めます。`
        : ins.financeIndex != null && ins.financeIndex >= 1
          ? `財政の面では、財政力指数が${ins.financeIndex.toFixed(2)}と1.0を超えています（指数のある${n(ins.financeCount)}団体中${ins.financeRank}位）。普通交付税に頼らない水準ですが、それは収入の強さの話で、支出の余裕とは別です。経常収支比率とあわせて下の財政の節で確認してください。`
          : `全国では${n(ins.total)}市区町村中${ins.popRank}位、${pref}内では${ins.prefCount}市区町村中${ins.popRankInPref}位の規模です。高齢化率は${pref}平均${ins.elderlyPref.toFixed(1)}%に対して${Math.abs(eldGapPref).toFixed(1)}ポイント${eldGapPref >= 0 ? "高い" : "低い"}水準で、県の中での立ち位置は全国平均との差とは別の顔を見せます。`;

  // 最後に残す問い: その街の組み合わせから生まれる確認事項を2つだけ
  const questions: string[] = [];
  if (growing && older) questions.push("増えた年代はどこか（転入か、施設入居か、出生か）");
  if (!growing && younger) questions.push("若い世代が残る理由は、仕事か、住まいか、通学圏か");
  if (older) questions.push("介護・医療の受け皿は、この年齢構成に合わせて計画されているか");
  if (younger) questions.push("保育・学校の定員は、子どもの割合に追いついているか");
  if (density != null && density <= 150) questions.push("集落ごとの移動手段と、免許を返納した後の足");
  if (density != null && density >= 3000) questions.push("駅前と郊外で、年齢構成と住まい方がどれだけ違うか");
  if (ins.financeIndex != null && ins.financeIndex < 0.4)
    questions.push("交付税に支えられる財政で、公共施設の更新計画はどう置かれているか");
  if (questions.length < 2)
    questions.push(`${pref}の中で、この街だけが担っている役割は何か`);
  if (questions.length < 2)
    questions.push("人口の近い自治体と比べて、どの指標が一番違うか");

  return (
    <section style={box}>
      <h2 style={h2}>{heading}</h2>
      <p style={p}>{first}</p>
      <p style={p}>{second}</p>
      <div style={{ marginTop: 24, background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 14, padding: 20 }}>
        <h3 style={{ fontSize: 18, margin: "0 0 10px" }}>
          {cityName}の数字から生まれる確認事項
        </h3>
        <ul style={{ lineHeight: 2, paddingLeft: 22, margin: 0, color: "#374151" }}>
          {questions.slice(0, 2).map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ul>
      </div>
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
