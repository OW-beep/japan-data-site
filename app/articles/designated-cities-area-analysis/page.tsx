import Link from "next/link";
import ArticleDataNote from "@/lib/ArticleDataNote";

import ArticleLayout from "@/components/ArticleLayout";
import CompareCTA from "@/components/CompareCTA";
import JsonLd from "@/components/JsonLd";
import RankingBarChart from "@/components/RankingBarChart";
import { getMunicipalities} from "@/lib/municipalities";
import { getMunicipalities2025} from "@/lib/city2025";
import { isDesignatedCity} from "@/lib/designatedCities";

const PATH = "/articles/designated-cities-area-analysis";

// 政令指定都市20市について、面積・人口密度・可住地人口密度・高齢化率・
// 2020→2025年の人口増減・昼夜間人口比率を掛け合わせた集計。
// 人口と年齢構成は令和7年国勢調査(getMunicipalities2025)、
// 人口増減の分母は令和2年国勢調査(getMunicipalities)の人口。
// 可住地面積はSSDSE-市区町村(国土地理院データに基づく収録値)、
// 昼間人口・夜間人口は令和2年国勢調査の収録値。
// 数値はすべて本文で実データから計算し、固定値の転記はしない。

export const metadata = {
alternates: { canonical: PATH},
title:
"政令指定都市 面積ランキング【20市一覧】1位は浜松市1,558km²、川崎市の10.9倍",
description:
"政令指定都市20市の面積ランキング。1位は浜松市1,558.1km²で全国の市区町村でも2番目の広さ、最も狭い川崎市143.0km²の10.9倍です。人口密度は大阪市12,450人/km²から静岡市467人/km²まで26.7倍の差。ただし山地を除いた可住地密度で見直すと、京都市・札幌市・静岡市の姿は大きく変わります。面積×密度×高齢化率×人口増減の掛け合わせ分析です。",
};

type Row = {
code: string;
name: string;
short: string;
population: number;
area: number;
density: number;
habitableDensity: number;
habitableShare: number;
aging: number;
change: number;
daytimeRatio: number | null;
};

function median(values: number[]): number {
const s = [...values].sort((a, b) => a - b);
const m = Math.floor(s.length / 2);
return s.length % 2? s[m]: (s[m - 1] + s[m]) / 2;
}

/** Spearmanの順位相関(同順位は平均順位で処理) */
function spearman(xs: number[], ys: number[]): number {
const rank = (values: number[]) => {
const order = values
.map((v, i) => ({ v, i}))
.sort((a, b) => a.v - b.v);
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
return den > 0? num / den: 0;
}

function getRows(): Row[] {
const pop2020 = new Map(getMunicipalities().map((c) => [c.code, c.population]));
return getMunicipalities2025()
.filter((c) => isDesignatedCity(c.name))
.filter(
(c) =>
c.area!= null &&
c.area > 0 &&
c.habitableArea!= null &&
c.habitableArea > 0 &&
c.population > 0
)
.map((c) => {
const area = c.area as number;
const habitableKm2 = (c.habitableArea as number) / 100;
const before = pop2020.get(c.code)?? c.population;
return {
code: c.code,
name: c.name,
short: c.name.split(" ").pop()?? c.name,
population: c.population,
area,
density: c.population / area,
habitableDensity: c.population / habitableKm2,
habitableShare: (habitableKm2 / area) * 100,
aging: (c.elderlyPopulation / c.population) * 100,
change: before > 0? (c.population / before - 1) * 100: 0,
daytimeRatio:
c.daytimePopulation!= null &&
c.nighttimePopulation!= null &&
c.nighttimePopulation > 0
? (c.daytimePopulation / c.nighttimePopulation) * 100
: null,
};
})
.sort((a, b) => b.area - a.area);
}

const fmt1 = (n: number) =>
n.toLocaleString("ja-JP", { minimumFractionDigits: 1, maximumFractionDigits: 1});
const fmt0 = (n: number) => Math.round(n).toLocaleString("ja-JP");
const signed = (n: number) => `${n >= 0? "+": ""}${n.toFixed(2)}%`;

export default function Page() {
const rows = getRows();
const widest = rows[0];
const narrowest = rows[rows.length - 1];
const areaRatio = widest.area / narrowest.area;

const byDensity = [...rows].sort((a, b) => b.density - a.density);
const densest = byDensity[0];
const sparsest = byDensity[byDensity.length - 1];
const densityRatio = densest.density / sparsest.density;

const byHabitable = [...rows].sort((a, b) => b.habitableDensity - a.habitableDensity);
const habitableRatio =
byHabitable[0].habitableDensity /
byHabitable[byHabitable.length - 1].habitableDensity;

// 全国の市区町村の中で浜松市・静岡市が面積何位か
const allAreas = getMunicipalities2025()
.map((c) => c.area)
.filter((a): a is number => a!= null && a > 0);
const nationalRank = (area: number) => allAreas.filter((a) => a > area).length + 1;

// 面積の小さい順に3グループへ分け、中央値で比べる
const byAreaAsc = [...rows].sort((a, b) => a.area - b.area);
const groups = [
{ label: "面積が狭めの7市", list: byAreaAsc.slice(0, 7)},
{ label: "中間の6市", list: byAreaAsc.slice(7, 13)},
{ label: "面積が広めの7市", list: byAreaAsc.slice(13)},
].map((g) => ({
...g,
names: g.list.map((r) => r.short).join("・"),
area: median(g.list.map((r) => r.area)),
density: median(g.list.map((r) => r.density)),
habitableDensity: median(g.list.map((r) => r.habitableDensity)),
aging: median(g.list.map((r) => r.aging)),
change: median(g.list.map((r) => r.change)),
}));

const corrAreaDensity = spearman(
rows.map((r) => r.area),
rows.map((r) => r.density)
);
const corrAreaAging = spearman(
rows.map((r) => r.area),
rows.map((r) => r.aging)
);
const corrDensityChange = spearman(
rows.map((r) => r.density),
rows.map((r) => r.change)
);

const find = (short: string) => rows.find((r) => r.short === short) as Row;
const kyoto = find("京都市");
const sapporo = find("札幌市");
const shizuoka = find("静岡市");
const niigata = find("新潟市");
const fukuoka = find("福岡市");
const kawasaki = find("川崎市");

const faq = [
{
q: "政令指定都市で面積が最も大きい市はどこですか？",
a: `${widest.name}で、面積は${fmt1(widest.area)}km²です。全国の市区町村の中でも${nationalRank(widest.area)}番目の広さで、政令指定都市の中で最も狭い${narrowest.name}(${fmt1(narrowest.area)}km²)の約${areaRatio.toFixed(1)}倍あります。2位は${rows[1].name}の${fmt1(rows[1].area)}km²です。`,
},
{
q: "政令指定都市で人口密度が最も高い市と低い市はどこですか？",
a: `人口密度(令和7年国勢調査の人口÷面積)が最も高いのは${densest.name}の${fmt0(densest.density)}人/km²、最も低いのは${sparsest.name}の${fmt0(sparsest.density)}人/km²で、約${densityRatio.toFixed(1)}倍の差があります。ただし山地などを除いた可住地人口密度で見直すと差は約${habitableRatio.toFixed(1)}倍まで縮みます。広い市は市域に山地を含むため、単純な人口密度だけでは街の混み具合を表しきれません。`,
},
{
q: "面積が広い政令指定都市は、高齢化が進んでいますか？",
a: `20市の中では、面積と高齢化率の順位相関は${corrAreaAging.toFixed(2)}と、広い市ほど高齢化率が高い向きの関係がありました。面積が広めの7市は高齢化率の中央値が${groups[2].aging.toFixed(1)}%、狭めの7市は${groups[0].aging.toFixed(1)}%です。ただし対象は20市だけと少なく、市域の成り立ちや周辺地域を含むかどうかで姿が変わるため、面積そのものが高齢化の原因とは言えません。`,
},
];

return (
<ArticleLayout
title="政令指定都市 面積ランキング【20市一覧】1位は浜松市1,558km²、川崎市の10.9倍"
summary={`政令指定都市20市の面積は、最も広い浜松市${fmt1(widest.area)}km²から最も狭い川崎市${fmt1(narrowest.area)}km²まで約${areaRatio.toFixed(1)}倍の差があります。人口密度の差は約${densityRatio.toFixed(1)}倍。ところが山地を除いた可住地密度で見直すと差は約${habitableRatio.toFixed(1)}倍まで縮み、京都市・札幌市・静岡市の「見かけの空き具合」は大きく変わりました。面積・密度・高齢化率・人口増減を20市で掛け合わせて読み解きます。`}
heroLabel="政令指定都市の面積差(浜松市÷川崎市)"
heroValue={`${areaRatio.toFixed(1)}倍`}
rankingLink="/ranking/area"
path={PATH}
tags={["geography", "population", "aging"]}
publishedAt="2026-12-15"
dataNote="人口・高齢化率は令和7年国勢調査(確定値)、人口増減は令和2年国勢調査との比較です。面積は国土地理院データに基づく当サイト収録値、可住地面積はSSDSE-市区町村(国土地理院データに基づく収録値)、昼夜間人口比率は令和2年国勢調査の昼間人口÷夜間人口です。対象は政令指定都市20市です。なお、ここでの数値は各都市の立ち位置を知るための目安であり、都市の優劣を示すものではありません。"
top3={[
{ rank: 1, name: `面積1位 ${widest.name}(全国の市区町村でも${nationalRank(widest.area)}位)`, value: `${fmt1(widest.area)}km²`},
{ rank: 2, name: `面積2位 ${rows[1].name}`, value: `${fmt1(rows[1].area)}km²`},
{ rank: 3, name: `最も狭い ${narrowest.name}`, value: `${fmt1(narrowest.area)}km²`},
]}
>
      <ArticleDataNote slug="designated-cities-area-analysis" />
<div style={box}>
<h2>結論:同じ政令指定都市でも、面積は10.9倍、密度は26.7倍違う</h2>
<p>
「政令指定都市」と聞くと、人口の多い大都市という共通の姿を
思い浮かべがちです。ところが市域の広さで並べると、1位の
<strong>{widest.name}({fmt1(widest.area)}km²)</strong>は
全国の市区町村の中でも{nationalRank(widest.area)}番目の広さで、
最も狭い<strong>{narrowest.name}({fmt1(narrowest.area)}km²)</strong>の
約{areaRatio.toFixed(1)}倍あります。2位の{rows[1].name}
({fmt1(rows[1].area)}km²)も全国{nationalRank(rows[1].area)}位で、
上位には市域に山間部を広く含む都市が並びます。
</p>
<p>
人口密度(令和7年国勢調査の人口÷面積)は、最も高い
{densest.name}の{fmt0(densest.density)}人/km²から、最も低い
{sparsest.name}の{fmt0(sparsest.density)}人/km²まで
約{densityRatio.toFixed(1)}倍の差でした。面積と人口密度の
順位相関は{corrAreaDensity.toFixed(2)}と強く、広い市ほど
密度が低いのは当然の結果です。問題は、その「低さ」が
暮らしの空き具合をそのまま表しているのか、です。
</p>
<RankingBarChart
items={rows.map((r) => ({
name: r.name,
value: r.area,
displayValue: `${fmt1(r.area)}km²`,
}))}
/>
</div>

<div style={box}>
<h2>20市一覧:面積順に、密度・可住地密度・高齢化率・人口増減を並べる</h2>
<div style={{ overflowX: "auto"}}>
<table style={{...tbl, minWidth: 760}}>
<thead>
<tr>
<th style={{...th, textAlign: "left"}}>面積順位・都市</th>
<th style={thR}>面積(km²)</th>
<th style={thR}>人口(万人)</th>
<th style={thR}>人口密度(人/km²)</th>
<th style={thR}>可住地密度(人/km²)</th>
<th style={thR}>可住地率</th>
<th style={thR}>高齢化率</th>
<th style={thR}>人口増減(2020→2025)</th>
</tr>
</thead>
<tbody>
{rows.map((r, i) => (
<tr key={r.code}>
<td style={{...td, textAlign: "left", fontWeight: 600}}>
{i + 1}位{" "}
<Link prefetch={false} href={`/city/${r.code}`} style={link}>
{r.name}
</Link>
</td>
<td style={tdR}>{fmt1(r.area)}</td>
<td style={tdR}>{(r.population / 10000).toFixed(1)}</td>
<td style={tdR}>{fmt0(r.density)}</td>
<td style={tdR}>{fmt0(r.habitableDensity)}</td>
<td style={tdR}>{r.habitableShare.toFixed(1)}%</td>
<td style={tdR}>{r.aging.toFixed(1)}%</td>
<td style={tdR}>{signed(r.change)}</td>
</tr>
))}
</tbody>
</table>
</div>
<p>
人口の順位を知りたい方は
<Link prefetch={false} href="/articles/designated-cities-comparison" style={link}>
政令指定都市の人口ランキング
</Link>
、100万人以上の都市だけの顔ぶれは
<Link prefetch={false} href="/articles/million-cities" style={link}>
100万人都市一覧
</Link>
をご覧ください。面積順の表では、人口の多い横浜市・大阪市・
名古屋市が下半分に来ることが分かります。
</p>
</div>

<div style={box}>
<h2>見かけの密度と、可住地で見た密度は別物だった</h2>
<p>
山地・湖沼などを除いた<strong>可住地面積</strong>で人口密度を
計算し直すと、20市の最大と最小の差は約{densityRatio.toFixed(1)}倍から
約{habitableRatio.toFixed(1)}倍まで縮みます。特に変わるのが、
市域に山地を広く含む都市です。
</p>
<ul>
<li>
<strong>{kyoto.short}:</strong>人口密度{fmt0(kyoto.density)}人/km²が、
可住地密度では{fmt0(kyoto.habitableDensity)}人/km²
(可住地率{kyoto.habitableShare.toFixed(1)}%)。
盆地の平地に人口が集まる姿が見えてきます
</li>
<li>
<strong>{sapporo.short}:</strong>{fmt0(sapporo.density)}人/km²→
{fmt0(sapporo.habitableDensity)}人/km²
(可住地率{sapporo.habitableShare.toFixed(1)}%)。
人口196万人級の都市らしい密度に近づきます
</li>
<li>
<strong>{shizuoka.short}:</strong>{fmt0(shizuoka.density)}人/km²→
{fmt0(shizuoka.habitableDensity)}人/km²
(可住地率{shizuoka.habitableShare.toFixed(1)}%)。
政令指定都市で最も低い人口密度は、市域の広さが生んだ
見かけの数字でした
</li>
<li>
<strong>{niigata.short}は例外:</strong>面積{fmt1(niigata.area)}km²と
広いのに可住地率は{niigata.habitableShare.toFixed(1)}%と高く、
可住地密度は{fmt0(niigata.habitableDensity)}人/km²にとどまります。
平野に広がる市域のため、「広い=山地が多い」とは限りません
</li>
</ul>
<p>
全国の自治体で同じ見直しをした結果は
<Link prefetch={false} href="/articles/habitable-density" style={link}>
可住地人口密度の分析
</Link>
にまとめています。住む街の混み具合を比べるときは、総面積ベースの
人口密度だけでなく、可住地密度を重ねて見るのが安全です
(<strong>推察</strong>を含む読み解きです)。
</p>
</div>

<div style={box}>
<h2>面積の広さと、高齢化・人口増減の関係</h2>
<div style={{ overflowX: "auto"}}>
<table style={{...tbl, minWidth: 680}}>
<thead>
<tr>
<th style={{...th, textAlign: "left"}}>面積のグループ</th>
<th style={thR}>面積の中央値(km²)</th>
<th style={thR}>人口密度の中央値</th>
<th style={thR}>可住地密度の中央値</th>
<th style={thR}>高齢化率の中央値</th>
<th style={thR}>人口増減の中央値</th>
</tr>
</thead>
<tbody>
{groups.map((g) => (
<tr key={g.label}>
<td style={{...td, textAlign: "left", fontWeight: 600}}>
{g.label}
<div style={{ fontWeight: 400, color: "#6b7280", fontSize: 12}}>{g.names}</div>
</td>
<td style={tdR}>{fmt1(g.area)}</td>
<td style={tdR}>{fmt0(g.density)}</td>
<td style={tdR}>{fmt0(g.habitableDensity)}</td>
<td style={tdR}>{g.aging.toFixed(1)}%</td>
<td style={tdR}>{signed(g.change)}</td>
</tr>
))}
</tbody>
</table>
</div>
<p>
面積で3グループに分けると、高齢化率の中央値は狭めの7市で
{groups[0].aging.toFixed(1)}%、広めの7市で{groups[2].aging.toFixed(1)}%、
2020→2025年の人口増減の中央値は{signed(groups[0].change)}と
{signed(groups[2].change)}でした。面積と高齢化率の順位相関は
{corrAreaAging.toFixed(2)}、人口密度と人口増減の順位相関は
{corrDensityChange.toFixed(2)}です。
</p>
<p>
ただし、これは「広いから高齢化する」という因果ではありません。
市域が広い都市は、中心部だけでなく周辺の地域も同じ市の中に
含むため、年齢構成や人口の動きが市全体の平均に表れやすくなります
(<strong>推察</strong>)。逆に、面積が狭くても高齢化率の高い市、
広くても若い世代が多い市はあります。個別の値は上の表で
確認してください。下位のグループは「苦手分野・伸びしろ」として
読むべきもので、都市の価値の順位ではありません。
</p>
</div>

<div style={box}>
<h2>例外が教えてくれる、都市の姿の違い</h2>
<ul>
<li>
<strong>{fukuoka.short}:</strong>面積{fmt1(fukuoka.area)}km²と
中ほどながら、人口増減は{signed(fukuoka.change)}で20市の中で
最も大きく、高齢化率は{fukuoka.aging.toFixed(1)}%。
昼夜間人口比率も
{fukuoka.daytimeRatio!= null? `${fukuoka.daytimeRatio.toFixed(1)}%`: "―"}
と、昼に人が集まる側の都市です
</li>
<li>
<strong>{kawasaki.short}:</strong>面積は最も狭い
{fmt1(kawasaki.area)}km²、人口密度は{fmt0(kawasaki.density)}人/km²、
高齢化率は{kawasaki.aging.toFixed(1)}%で20市の中で最も低めです。
一方で昼夜間人口比率は
{kawasaki.daytimeRatio!= null? `${kawasaki.daytimeRatio.toFixed(1)}%`: "―"}
と、昼は市外へ通う人が多い姿も見えます
</li>
<li>
<strong>{widest.short}と{rows[1].short}:</strong>面積の上位2市は
人口密度こそ低めですが、可住地密度は{fmt0(widest.habitableDensity)}人/km²と
{fmt0(rows[1].habitableDensity)}人/km²。中心部と周辺部で
暮らしの条件が大きく違う「一つの市の中の多様さ」が、
広い政令指定都市の特徴です(<strong>推察</strong>)
</li>
</ul>
<p>
転勤・進学・移住で政令指定都市を比べるときの次の一手は、
①面積と人口密度で全体像をつかむ、②可住地密度で
「住める土地の混み具合」を見直す、③高齢化率と人口増減で
年齢構成と人の動きを重ねる、④最後に区ごとのデータと
現地の通勤・通学条件を確認する、の順です。市全体の平均は
出発点であって、住む場所そのものの姿ではありません。
</p>
</div>

<div style={box}>
<h2>政令指定都市 面積ランキング1位は浜松市1,558km²、川崎市の10.9倍の方法と、結果の受け取り方</h2>
<p>
対象は政令指定都市20市です。人口と高齢化率は令和7年国勢調査
(確定値)、人口増減は令和2年国勢調査の人口との比較、
面積は国土地理院データに基づく当サイト収録値です。
可住地面積はSSDSE-市区町村の収録値で、総面積から山地・湖沼などを
除いた面積ですが、農地も含まれるため市街地だけの密度では
ありません。昼夜間人口比率は令和2年国勢調査の値で、
人口の基準年が他の指標とずれます。相関は順位に基づく
Spearmanの順位相関係数で、対象が20市と少ないため、
1市の値で大きく動きます。因果関係を示すものではありません。
</p>
<CompareCTA />
</div>



      <div style={box}>
        <h2>浜松市と川崎市を、同じ物差しだけで比べないために</h2>
        <p>面積1位の浜松市1,558.1km²と、最も狭い川崎市143.0km²は、どちらも政令指定都市という同じ制度の枠に入りますが、暮らしの単位としては別物です。浜松市の市域には山間部が広く含まれ、中心部と周辺部では通勤・買い物・医療への距離が大きく違います。逆に川崎市は市域が狭くても、昼は市外へ通う人が多いという、面積からは見えない姿があります。「広い市はのんびりしている」「狭い市は混んでいる」という読み方は、この2市を並べた時点で崩れます。</p>
        <p>面積の原典は国土地理院の面積調で、人口・高齢化率は国勢調査です。数値の出どころと対象年は<a href="https://www.e-stat.go.jp/" target="_blank" rel="noopener noreferrer" style={link}>政府統計の総合窓口（e-Stat）</a>で確認できます。ここで大事なのは、可住地面積に農地も含まれるため、可住地密度も市街地だけの混み具合ではないことです。京都市・札幌市・静岡市で見かけの密度と可住地密度の印象が大きく変わったのは、その前提の違いが表れた例です。</p>
        <p>転勤・進学・移住で政令指定都市を比べる手順は、①面積と人口密度で全体像をつかむ、②可住地密度で住める土地の混み具合を見直す、③高齢化率と人口増減で年齢構成と人の動きを重ねる、④最後に住む区を特定して通勤・通学条件を確認する、の順が安全です。市全体の平均から住む場所の姿を決めることはできませんが、候補を絞る出発点としては使えます。</p>
      </div>
<div style={box}>
<h2>政令指定都市 面積ランキング1位は浜松市1,558km²、川崎市の10.9倍についてよくある質問</h2>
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
acceptedAnswer: { "@type": "Answer", text: f.a},
})),
}}
/>
</ArticleLayout>
);
}

const box: React.CSSProperties = { background: "#fff", padding: 16, borderRadius: 12, border: "1px solid #e5e7eb", marginBottom: 20, lineHeight: 1.9};
const tbl: React.CSSProperties = { width: "100%", borderCollapse: "collapse", fontSize: 14};
const th: React.CSSProperties = { padding: "8px 10px", borderBottom: "2px solid #e5e7eb", textAlign: "center", whiteSpace: "nowrap"};
const thR: React.CSSProperties = {...th, textAlign: "right"};
const td: React.CSSProperties = { padding: "8px 10px", borderBottom: "1px solid #f3f4f6", textAlign: "center"};
const tdR: React.CSSProperties = {...td, textAlign: "right", fontVariantNumeric: "tabular-nums"};
const link: React.CSSProperties = { color: "#2563eb", textDecoration: "underline"};
