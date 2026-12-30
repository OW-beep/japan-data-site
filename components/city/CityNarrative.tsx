import Link from "next/link";
import { getCityInsight } from "@/lib/cityInsight";

const n = (v: number) => Math.round(v).toLocaleString("ja-JP");
const signed = (v: number) => `${v > 0 ? "+" : ""}${n(v)}`;

/**
 * 人口変化の分解 (v57)。
 *
 * 旧版は全自治体で「人口は○人で全国○位、県内○位。高齢化率は○%で
 * 全国より○ポイント高く…」と同じ順序の文を並べていた。
 * 新版は2020→2025年の変化を「誰が増え、誰が減ったか」に分解する:
 * 高齢者数・子ども数・現役世代数の増減を実数で出し、
 * 総数の動きと中身の動きが食い違う街では、その食い違いを主役にする。
 * 率は公表値の丸めを含むため、人数は概算として示す。
 */
export default function CityNarrative({
  code,
  compact = false,
}: {
  code: string;
  compact?: boolean;
}) {
  const i = getCityInsight(code);
  if (!i) return null;

  const eldNow = (i.pop * i.elderlyRate) / 100;
  const chdNow = (i.pop * i.childRate) / 100;
  const workNow = i.pop - eldNow - chdNow;
  const has2020 = i.elderlyRate2020 != null && i.childRate2020 != null;
  const eld2020 = has2020 ? (i.pop2020 * i.elderlyRate2020!) / 100 : null;
  const chd2020 = has2020 ? (i.pop2020 * i.childRate2020!) / 100 : null;
  const work2020 =
    eld2020 != null && chd2020 != null ? i.pop2020 - eld2020 - chd2020 : null;

  const dEld = eld2020 != null ? eldNow - eld2020 : null;
  const dChd = chd2020 != null ? chdNow - chd2020 : null;
  const dWork = work2020 != null ? workNow - work2020 : null;
  const dPop = i.pop - i.pop2020;

  // 食い違いの判定: 総数と現役世代、総数と子どもの向きが逆か。
  // 増減が0人(表示上0人になる丸め・浮動小数の誤差を含む)は「逆向き」ではない。
  // 例: 利島村は現役世代が2020年197人→2025年197人で増減なしなのに、
  // 概算の浮動小数誤差の符号で逆向きと判定されていた(週次ファクトチェック第6週#4)。
  const opposite = (d: number | null) =>
    d != null &&
    Math.round(d) !== 0 &&
    dPop !== 0 &&
    Math.sign(Math.round(d)) !== Math.sign(dPop);
  const workOpposite = opposite(dWork);
  const childOpposite = opposite(dChd);

  const heading = workOpposite
    ? `${i.short}は、総数と現役世代の動きが逆向きです`
    : childOpposite
      ? `${i.short}では、子どもの数だけが総数と逆に動いています`
      : dPop >= 0
        ? `${i.short}の5年間: 増えた中身を年代で分ける`
        : `${i.short}の5年間: 減った中身を年代で分ける`;

  const lead = workOpposite
    ? `総人口は${signed(dPop)}人（${i.popChangePct > 0 ? "+" : ""}${i.popChangePct.toFixed(1)}%）なのに、15〜64歳の現役世代は概算で${signed(dWork!)}人と逆向きに動いています。総数の増減だけでは、この街の担い手の変化は読めません。`
    : childOpposite
      ? `総人口は${signed(dPop)}人ですが、15歳未満の子どもは概算で${signed(dChd!)}人と逆向きです。保育と学校の需要は総数ではなく、この子どもの実数で決まります。`
      : `2020年から2025年にかけて、${i.short}の人口は${n(i.pop2020)}人から${n(i.pop)}人へ、${signed(dPop)}人（${i.popChangePct > 0 ? "+" : ""}${i.popChangePct.toFixed(1)}%）動きました。増減率の全国順位は${i.popChangeRank}位/${n(i.popChangeTotal)}です（2020年人口が0の双葉町を除く）。`;

  const rows =
    dEld != null && dChd != null && dWork != null
      ? [
          { label: "65歳以上", now: eldNow, diff: dEld, rate: i.elderlyRate },
          { label: "15〜64歳", now: workNow, diff: dWork, rate: (workNow / i.pop) * 100 },
          { label: "15歳未満", now: chdNow, diff: dChd, rate: i.childRate },
        ]
      : null;

  // 支える側と支えられる側の比率 (現役1人あたりの高齢者数) の変化
  const supportNow = workNow > 0 ? eldNow / workNow : null;
  const support2020 =
    eld2020 != null && work2020 != null && work2020 > 0 ? eld2020 / work2020 : null;

  return (
    <section style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 18, padding: 34, marginBottom: 40 }}>
      <h2 style={{ fontSize: 26, fontWeight: 800, marginBottom: 16, lineHeight: 1.5 }}>{heading}</h2>
      <p style={{ lineHeight: 2, color: "#374151" }}>{lead}</p>

      {rows && (
        <div style={{ overflowX: "auto", marginTop: 18 }}>
          <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 15 }}>
            <thead>
              <tr>
                {["年代", "2025年の人数（概算）", "割合", "2020年からの増減（概算）"].map((h) => (
                  <th key={h} style={{ textAlign: "left", padding: "10px 12px", borderBottom: "2px solid #e5e7eb", color: "#374151" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label}>
                  <td style={td}><strong>{r.label}</strong></td>
                  <td style={td}>約{n(r.now)}人</td>
                  <td style={td}>{r.rate.toFixed(1)}%</td>
                  <td style={{ ...td, color: r.diff >= 0 ? "#1d4ed8" : "#b45309", fontWeight: 700 }}>
                    {signed(r.diff)}人
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {supportNow != null && support2020 != null && (
        <p style={{ lineHeight: 2, color: "#374151", marginTop: 18 }}>
          現役世代1人あたりの高齢者数は、2020年の約{support2020.toFixed(2)}人から
          2025年は約{supportNow.toFixed(2)}人になりました。
          {supportNow > support2020 + 0.02
            ? "支える側の負担が重くなる方向で、介護・医療・移動の計画がこの速さに合っているかが次の確認です。"
            : supportNow < support2020 - 0.02
              ? "支える側の負担が軽くなる方向です。現役世代の転入か、高齢者数の伸びの鈍化かで理由は分かれます。"
              : "ほぼ横ばいで、年齢構成の変化は緩やかです。"}
          高齢化率そのものは{i.elderlyRate.toFixed(1)}%（全国平均{i.elderlyNat.toFixed(1)}%、
          {i.pref}平均{i.elderlyPref.toFixed(1)}%）です。
        </p>
      )}

      {(() => {
        // 運営者の読み方: 指標の組み合わせが「直感とずれる」自治体では、
        // そのずれを主役にして、次に確認すべき点を具体的に示す。
        // 組み合わせは自治体ごとに違うため、同じ文型の繰り返しにならない。
        const notes: string[] = [];
        if (i.financeIndex != null && i.financeIndex >= 1 && dPop < 0) {
          notes.push(
            `財政力指数は${i.financeIndex.toFixed(2)}と1.0以上で財政の土台は強いのに対し、人口は5年で${signed(dPop)}人と減っています。発電所・工場・観光など税源の立地で財政が支えられている型では、財政の強さと人の動きは別々に読む必要があります。移住や事業の判断では、財政力指数よりも現役世代の実数の動きを先に見てください。`
          );
        } else if (i.financeIndex != null && i.financeIndex < 0.35 && dPop > 0) {
          notes.push(
            `財政力指数は${i.financeIndex.toFixed(2)}と財政の土台は薄い側ですが、人口は5年で${signed(dPop)}人と増えています。人の動きと財政の土台は必ずしも連動せず、交付税など国の財政調整で支えられている部分が大きい型です。暮らしの判断では、財政力指数の低さだけで候補から外さず、保育・医療・買い物の実態を確認してください。`
          );
        }
        if (i.elderlyRate > i.elderlyNat + 5 && i.childRate >= i.childNat) {
          notes.push(
            `高齢化率は${i.elderlyRate.toFixed(1)}%と全国平均${i.elderlyNat.toFixed(1)}%を大きく上回る一方、子ども人口割合は${i.childRate.toFixed(1)}%と全国平均${i.childNat.toFixed(1)}%を下回っていません。高齢層と子育て層が同居する構成で、介護と保育の両方の需要が同時に立つ街です。どちらか一方の指標だけで「高齢の街」「子育ての街」と決めない読み方が合います。`
          );
        } else if (i.elderlyRate < i.elderlyNat - 3 && dPop < 0) {
          notes.push(
            `高齢化率は${i.elderlyRate.toFixed(1)}%と全国平均${i.elderlyNat.toFixed(1)}%より低く年齢構成は若い側なのに、人口は5年で${signed(dPop)}人と減っています。若さが人の定着に直結していない型で、仕事・進学での転出先がどこかを確認すると、この街の伸びしろが見えてきます。`
          );
        }
        if (notes.length === 0 && i.popChangePct >= 2) {
          notes.push(
            `人口は5年で${i.popChangePct.toFixed(1)}%増え、全国でも伸びが大きい側です。増えた中身が現役世代か高齢層かで、保育・学校・介護の需要の出方は正反対になります。上の年代別表で、どの年代が増えたかを先に確認してください。`
          );
        } else if (notes.length === 0 && i.popChangePct <= -5) {
          notes.push(
            `人口は5年で${i.popChangePct.toFixed(1)}%減り、全国でも減り幅が大きい側です。順位よりも、買い物・医療・交通といった変わりにくい基盤が保たれているかと、現役世代の実数がどれだけ残っているかで読むのが運営者の勧めです。`
          );
        }
        if (i.pop < 10000) {
          notes.push(
            `人口${n(i.pop)}人の小規模自治体では、数世帯の転入・転出で率が大きく動きます。順位や増減率は1年単位で追わず、5年の実数の動きと、買い物・医療までの距離のような変わりにくい条件で読むのが運営者の勧めです。`
          );
        }
        if (notes.length === 0) return null;
        return (
          <div style={{ background: "#f8fafc", border: "1px solid #e5e7eb", borderRadius: 12, padding: "16px 20px", marginTop: 18 }}>
            <h3 style={{ fontSize: 17, fontWeight: 800, marginBottom: 8 }}>
              運営者の読み方：{i.short}で次に見る点
            </h3>
            {notes.map((t) => (
              <p key={t.slice(0, 24)} style={{ lineHeight: 2, color: "#374151", margin: "6px 0" }}>{t}</p>
            ))}
          </div>
        );
      })()}

      {!compact && i.standouts.length > 0 && (
        <p style={{ lineHeight: 2, color: "#374151" }}>
          全国の分布で両端に寄っているのは、
          {i.standouts.map((s, k) => (
            <span key={s.label}>
              {k > 0 ? "、" : ""}
              {s.label}（{s.rank}位/{n(s.of)}）
            </span>
          ))}
          です。順位の意味は指標ごとに違うので、各ランキングの解説とあわせて読んでください。
        </p>
      )}

      <p style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.9, marginTop: 16 }}>
        人数は公表された割合からの概算で、丸めの分だけ実数とずれます。
        人口・年齢構成は{i.label}に基づきます。ほかの自治体と並べる場合は
        <Link prefetch={false} href="/compare" style={{ color: "#2563eb" }}> 比較ツール</Link>
        で、同じ年代の実数同士を比べてください。
      </p>
    </section>
  );
}

const td = { padding: "10px 12px", borderBottom: "1px solid #f3f4f6", color: "#374151" } as const;
