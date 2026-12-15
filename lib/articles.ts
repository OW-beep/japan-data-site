/**
 * 記事の一覧(単一の情報源)。
 *
 * ここに1行追加すると、次の場所へ自動で反映される:
 *   - トップページ「新着」セクション
 *   - /articles 記事一覧(新しい順・NEWバッジ)
 *   - 各記事の末尾の「新着記事」ブロック
 *   - sitemap.xml(lastModified に記事の公開日を使用)
 *
 * 新しい記事を作ったら、この配列の先頭に必ず1行追加すること。
 * 追加漏れは `npm run check:articles` で検出できる。
 *
 * date は記事の publishedAt と同じ日付(YYYY-MM-DD)にする。
 */
import { isReleased, releaseDate } from "./release";

export type ArticleEntry = {
  slug: string;
  date: string;
  title: string;
  desc: string;
};

/** 予約公開(lib/release.ts)の判定を入れる前の、登録済みの全記事。公開チェックなどの内部用 */
export const ALL_ARTICLE_ENTRIES: ArticleEntry[] = [
  { slug: "designated-cities-area-analysis", date: "2026-12-15", title: "政令指定都市 面積ランキング【20市一覧】1位は浜松市1,558km²、川崎市の10.9倍", desc: "政令指定都市20市の面積は、最も広い浜松市1,558.1km²(全国の市区町村でも2位)から最も狭い川崎市143.0km²まで10.9倍の差。人口密度は大阪市12,450人/km²から静岡市467人/km²まで26.7倍違います。ただし山地を除いた可住地密度で見直すと差は11.0倍まで縮み、京都市・札幌市・静岡市の姿は大きく変わりました。面積×密度×高齢化率×人口増減を20市で掛け合わせ分析します。" },
  { slug: "birth-rate-future-population-analysis", date: "2026-12-11", title: "子どもが多い街は、2050年も人が残るのか｜出生率×将来推計人口を1,655自治体で掛け合わせ分析", desc: "合計特殊出生率と2050年人口維持率(2020年=100)を1,655自治体で掛け合わせると、順位相関は0.20と弱い関係でした。出生率2.25で最も高い徳之島町でも維持率は60.8%、出生率1.8以上の73自治体のうち34は70%未満です。一方、出生率1.59の流山市は120.9%。将来の人口を強く映していたのは出生率単独ではなく、いまの年齢構成と人の出入りでした。" },
  { slug: "life-expectancy-vacant-house-analysis", date: "2026-12-10", title: "空き家が多い街は短命なのか｜平均寿命×空き家率を1,207自治体で掛け合わせ分析", desc: "平均寿命と空き家率を1,207自治体で掛け合わせると、順位相関は-0.34。空き家が多いグループほど平均寿命はやや短い階段でした。ただし空き家率70.4%で最も高い軽井沢町は平均寿命85.4歳と上位で、空き家率も寿命も上位25%に入る自治体は人口1万人以上のものだけで44。統計の「空き家」には別荘や賃貸用も含まれ、空き家の中身が街ごとに違うことが数字の読み方を分けていました。" },
  { slug: "life-expectancy-income-analysis", date: "2026-12-09", title: "所得が高い街ほど長生きなのか｜平均寿命×課税所得を1,712自治体で掛け合わせ分析", desc: "平均寿命と納税義務者1人あたり課税所得を1,712自治体で掛け合わせると、関係は男女でまったく違いました。男性は順位相関0.34で、所得上位25%の街は下位25%より中央値で0.7歳長い一方、女性は相関0.10で中央値は87.5〜87.6歳とほぼ横ばい。所得が下位でも長生きな街は人口1万人以上のものだけで29、所得752万円の猿払村は男性の寿命が全国の参考値を下回るなど、例外にも顔ぶれがあります。「お金と寿命」の関係は、男性の寿命のばらつきに表れていました。" },
  { slug: "life-expectancy-future-population-analysis", date: "2026-12-09", title: "長生きの街は、2050年も人が残るのか｜平均寿命×将来推計人口を1,875自治体で掛け合わせ分析", desc: "平均寿命と2050年人口の2020年比を1,875自治体で掛け合わせると、順位相関は0.38。2050年も人口が保たれるグループは平均寿命の中央値が84.80歳、大きく減るグループは84.15歳でした。人口が維持・増加する104自治体の中央値は84.85歳です。ただし平均寿命が全国上位の伊那市(86.0歳)でも2050年は76%まで減る推計で、長生きと人口維持は重なるけれど別の話でした。" },
  { slug: "foreign-corporate-cross-analysis", date: "2026-12-08", title: "外国人が多い街ほど、会社は生まれるのか｜外国人比率×新設法人を1,553自治体で掛け合わせ分析", desc: "外国人比率と人口1,000人あたりの新設法人数を1,553自治体で掛け合わせると、順位相関は0.30。比率が高いグループほど新設は多いものの、5%以上では頭打ちでした。比率が全国1位の川上村(18.99%)は新設2件で純減の一方、ニセコ町・白馬村など国際リゾートは比率3〜5%で新設が中央値の6〜8倍。「外国人が多い」の中身の違いが、起業の活発さを分けていました。" },
  { slug: "birth-rate-income-analysis", date: "2026-12-08", title: "所得が高い街ほど子どもが生まれるのか｜出生率×課税所得を1,683自治体で掛け合わせ分析", desc: "合計特殊出生率と納税義務者1人あたり課税所得を1,683自治体で掛け合わせると、相関は-0.18。所得で4グループに分けても出生率の中央値は1.38〜1.44とほぼ横ばいでした。出生率が高いのは沖縄・鹿児島、所得が高く出生率が低いのは東京の区。一方、所得も出生率も高い街も28あり、その共通点は大都市近郊で子育て世代が流入していることでした。" },
  { slug: "future-population-fiscal-analysis", date: "2026-12-04", title: "2050年も人口が保たれる街は、いま財政に余裕がある街なのか｜将来推計×財政力の掛け合わせ分析", desc: "社人研の2050年人口推計(2020年=100)と財政力指数を1,705自治体で掛け合わせると、相関は0.73。2050年も人口が保たれる自治体は財政力の中央値が0.87、4割以上減る自治体は0.27でした。ただし人口が減っても発電所や観光の税源で財政が強い街、人口が保たれるのに財政の土台が薄い村もあり、「将来の人口」と「いまの財政」は重なるけれど同じではありません。" },
  { slug: "fund-per-capita-analysis", date: "2026-12-02", title: "自治体の貯金、1人あたり日本一は青ヶ島村713万円｜財政調整基金×人口・財政力の掛け合わせ分析", desc: "財政調整基金(自治体の貯金)を2025年国勢調査の人口で割ると、1位は人口168人の青ヶ島村で1人あたり713万円、全国平均は5.4万円でした。ところが上位は財政力の弱い自治体ばかりで、財政力指数との関係は「強い街ほど貯金が多い」の逆。1,740自治体の掛け合わせ分析で、貯金の多さを決めるものが見えてきます。" },
  { slug: "water-rate-gap-analysis", date: "2026-11-30", title: "水道料金の自治体格差は約8倍｜一番高い夕張市6,966円、安い赤穂市869円はなぜか", desc: "水道料金(月20㎥)は一番高い北海道夕張市が6,966円、安い兵庫県赤穂市が869円と約8倍の差。高い上位3自治体はすべて北海道の小規模自治体で、人口減少・低い人口密度・財政力の弱さが重なっていました。料金の差を生む構造を、人口・財政データと掛け合わせて分析します。" },
  { slug: "income-population-analysis", date: "2026-11-21", title: "平均所得が高い街は人口が増えるのか｜課税所得×人口増減を1,740自治体で分析", desc: "納税者1人あたり課税所得と2020→2025年の人口増減を全国1,740自治体で掛け合わせると、相関は0.40。人口が増えた169自治体の72.8%が所得の上位25%でした。ただし高所得でも減る街、平均以下でも増える街もあり、所得は「稼げる仕事の土台」を見る指標でした。" },
  { slug: "retirement-city-guide", date: "2026-11-19", title: "老後の移住先・セカンドライフの街選び｜医療と生活費で失敗しないデータの見方", desc: "退職後の移住先選びで見るべき医師数・地価・財政・買い物アクセスを、人口10万人以上の市の実データで解説。高齢化率と医師数はほぼ無関係で、決め手は医療の拠点都市かどうかでした。データでは測れない注意点も正直にまとめます。" },
  { slug: "young-single-city-guide", date: "2026-11-19", title: "初めての一人暮らしの街選び｜地価と若者の動きで見る、家賃を抑えて失敗しない方法", desc: "地価と20代の転入を掛け合わせると相関は0.73と、地価が高い街ほど若者が集まっていました。その中間で「地価は東京の3分の1以下なのに20代が集まる市」39市を実例で紹介。数字では見えない現地確認リストも。" },
  { slug: "foreign-population-cross-analysis", date: "2026-11-18", title: "外国人が多い街は人口が減りにくいのか？外国人比率と人口増減を掛け合わせた分析", desc: "外国人比率と2020→2025年の人口増減を全国1,740自治体で掛け合わせると相関は0.30。効いていたのは転入ではなく、若い世代が多い年齢構成による自然減の緩やかさでした。" },
  { slug: "vacant-land-price-analysis", date: "2026-11-16", title: "空き家率が高い街は衰退しているのか？地価と掛け合わせて分かった「別荘地の空き家」", desc: "空き家率と地価を全国1,000超の自治体で掛け合わせると、相関は-0.48。ところが空き家率トップは軽井沢町70%・熱海市53%と、衰退ではなく別荘地でした。空き家率の正しい読み方を解説。" },
  { slug: "finance-population-cross-analysis", date: "2026-11-16", title: "財政力が高い街ほど人は増えるのか？財政力指数と人口増減を掛け合わせた分析", desc: "相関は0.63と強いのに、財政力が高い自治体の約7割は人口減。発電所・空港の立地町と、増えている豊かな街の違いを分析。" },
  { slug: "aging-doctors-mismatch-analysis", date: "2026-11-16", title: "高齢化が進む街ほど医師が少ない？「医療ミスマッチ」を掛け合わせ分析", desc: "高齢化率と医師数の相関は弱く、決め手は拠点病院の有無。高齢化率50%で医師が平均の3割の街と、例外の街を分析。" },
  { slug: "moving-city-data-guide", date: "2026-11-16", title: "移住先の選び方｜データで見る自治体選びの5指標と失敗しない手順", desc: "社会増減率・人口の将来・財政力指数・空き家率・昼夜間人口比率の5指標で移住先の候補を絞る方法を、実データとあわせて解説。現地確認のポイントも。" },
  { slug: "child-friendly-city-data-guide", date: "2026-11-16", title: "子育てしやすい街の見方｜出生率だけでは分からない5つのデータ", desc: "子どもの割合、保育園の入りやすさ、子育て世代の転入、小学校の規模、医療の5データを、人口10万人以上の市の実例で比べます。" },
  { slug: "light-car-ownership-analysis", date: "2026-11-06", title: "軽自動車が多い街・少ない街ランキング【令和7年度】", desc: "軽自動車(四輪乗用・自家用)の台数を人口100人あたりで比較。所得や人口密度との関係と、車が必要な街で暮らす人の備えを分析。" },
  { slug: "future-million-cities", date: "2026-11-05", title: "100万人都市は2050年にどうなる?【将来推計】", desc: "100万人を割る都市、人口が増えても75歳以上が増える都市、全国の市の将来を、国立社会保障・人口問題研究所の推計で分析。" },
  { slug: "municipal-income-analysis", date: "2026-11-04", title: "所得が高い市区町村ランキング【令和7年度】", desc: "納税義務者1人あたりの課税対象所得を、令和7年度の課税データで分析。所得が高い街・低い街と、暮らしとの関係を読み解きます。" },
  { slug: "agri-output-per-capita", date: "2026-10-16", title: "人口あたりの農業産出額が多い市町村(令和6年)", desc: "農業産出額を人口で割って比べると、規模の大きい産地とは違う顔ぶれになります。人口5,000人以上の市町村と、市だけのランキング。" },
  { slug: "agri-top-municipalities", date: "2026-10-16", title: "農業産出額が多い市町村の稼ぎ方(畜産型・野菜型・米型)", desc: "農業産出額の上位20市町村について、米・野菜・果実・花き・畜産のどれで稼いでいるかの内訳を比べました。" },
  { slug: "agri-prefecture-top", date: "2026-10-16", title: "農業産出額が最も多い市町村、47都道府県の一覧", desc: "都道府県ごとに、農業産出額(令和6年・推計)が最も多い市町村と上位3位を一覧にしました。" },
  { slug: "million-cities-population-change", date: "2026-10-15", title: "100万人都市の人口は増えた?減った?(2020→2025)", desc: "令和7年国勢調査で、100万人以上の都市の人口増減を比較。千葉市が100万人に届くかも検証。" },
  { slug: "city-population-tiers", date: "2026-10-15", title: "人口30万人・50万人・100万人以上の都市一覧【2025年】何市ある？40万人台も", desc: "全国792市を人口規模で区切ると、100万人以上11市・50万人以上26市・40万人以上42市・30万人以上70市・10万人以上255市(2025年国勢調査)。30万人台・40万人台の都市名と、政令指定都市・中核市の人口要件も整理しました。" },
  { slug: "elderly-population-change-2025", date: "2026-10-10", title: "高齢者の人口が減り始めた市区町村はどこ？", desc: "令和7年国勢調査で、65歳以上の人口と高齢化率の2020年からの変化を自治体ごとに調べました。" },
  { slug: "child-population-change-2025", date: "2026-10-10", title: "子ども(15歳未満)が増えた市区町村はどこ？", desc: "令和7年国勢調査で、15歳未満の人口の2020年からの変化を自治体ごとに調べました。" },
  { slug: "population-change-2025", date: "2026-10-10", title: "令和7年国勢調査で人口が増えた市区町村はどこ？", desc: "2020年から2025年の人口増減を全国で比較。増加率の上位、都道府県別、政令指定都市の変化。" },
  { slug: "pedestrian-accident-municipal-analysis", date: "2026-10-08", title: "歩行者が関わる事故の割合が高い街はどこ？", desc: "人身事故のうち歩行者の事故(人対車両)の割合を市区町村別に計算し、人口密度・高齢化率との関係を調べました。" },
  { slug: "pedestrian-accident-age-analysis", date: "2026-10-08", title: "歩行者の事故、年齢で何が違う？", desc: "歩行者の事故を年齢層別に集計。事故に遭う人数と、亡くなる人の割合を比べました。" },
  { slug: "dusk-accident-analysis", date: "2026-10-08", title: "日が短くなる秋、交通事故が増えるのは何時？", desc: "日没前後の事故の割合を月別に集計。夕暮れから夜の歩行者の事故が死亡事故になりやすいことも確かめました。" },
  { slug: "bicycle-accident-analysis", date: "2026-10-05", title: "自転車が関わる事故の割合が高い街はどこ？", desc: "人身事故のうち自転車が絡む割合を市区町村別に計算し、人口密度との関係を調べました。" },
  { slug: "fatal-accident-rate-analysis", date: "2026-10-05", title: "交通事故が多い街ほど、死亡事故になりにくい？", desc: "人身事故のうち死亡事故になる割合(致死率)を市区町村別に計算。人口密度・高齢化率との関係も。" },
  { slug: "accident-daytime-population", date: "2026-10-05", title: "交通事故が多い街は、昼間人口で割ると入れ替わる？", desc: "夜間人口あたりと昼間人口あたりの人身事故を比較。順位がどう入れ替わるかを独自の加工データで調べました。" },
  { slug: "elderly-driver-accident-analysis", date: "2026-10-05", title: "高齢ドライバーの事故が多いのはどこ？", desc: "75歳以上が第1当事者の事故の割合を、都道府県別・市区町村別に分析。高齢化率との関係も調べました。" },
  { slug: "icy-road-accident-analysis", date: "2026-10-02", title: "雪道・凍結路で事故が多いのはどこ？", desc: "警察庁の令和7年データで、凍結・積雪路面の事故の時期・地域・死亡事故の割合を分析。" },
  { slug: "big-city-migration", date: "2026-10-02", title: "引っ越し先に選ばれている大都市はどこ？", desc: "政令指定都市20市と東京23区の転入超過を比較。人が集まる大都市と、出ていく大都市を分析します。" },
  { slug: "furusato-nozei-concentration", date: "2026-10-02", title: "ふるさと納税の受入額は一部の自治体に集中している？", desc: "上位10自治体・100自治体のシェアと、人口規模別の傾向を総務省データで分析。寄付先選びのポイントも。" },
  { slug: "city-town-village-population", date: "2026-10-02", title: "市・町・村の違いは人口5万人？", desc: "人口が最も少ない市と、5万人を超える町村をデータで調査。市の法律上の要件もあわせて解説します。" },
  { slug: "prefectural-capital-population", date: "2026-10-01", title: "県庁所在地 人口ランキング【2025年・46道府県】1位横浜375万人、県内最大でないのは6県", desc: "県庁所在地の人口ランキング(2025年国勢調査・東京都を除く46道府県)。1位は横浜市375.1万人、最も人口が少ないのは鳥取市17.9万人。県庁所在地が県内最大の都市ではない県は6県に増え、茨城県ではつくば市(26.9万人)が水戸市(26.6万人)を上回りました。" },
  { slug: "furusato-nozei-2026-guide", date: "2026-09-30", title: "ふるさと納税2026の期限は12月31日まで｜ワンストップ特例は1月10日必着", desc: "2026年分の寄付は12月31日までに決済完了、ワンストップ特例は2027年1月10日必着。ポイント付与禁止後の選び方と、受入額が多い自治体のデータも。" },
  { slug: "designated-cities-comparison", date: "2026-09-30", title: "政令指定都市 人口ランキング【2025年・20市一覧】横浜375万・大阪281万・名古屋235万", desc: "政令指定都市20市の人口ランキング一覧(2025年国勢調査)。横浜市375.1万人・大阪市280.5万人・名古屋市234.5万人から静岡市65.9万人まで全20市を比較。100万人に届かない政令市は9市、面積最大は浜松市1,558km²です。" },
  { slug: "marriage-birthrate-analysis", date: "2026-09-29", title: "婚姻率と出生率の関係", desc: "東京都心は結婚は多いのに子どもは少ない。大都市限定では相関係数-0.51という逆相関を検証します。" },
  { slug: "municipality-name-trivia", date: "2026-09-26", title: "生き物の漢字がつく市は61｜動物の名前がつく市区町村一覧", desc: "全国1,741市区町村の名前を調査。動物・魚の漢字を含む自治体は61(市は34)、最多の漢字は「鹿」の13自治体、人口最大は「馬」の練馬区でした。最長の地名は7文字で3市が並びます。" },
  { slug: "daytime-restaurant-density-analysis", date: "2026-09-25", title: "昼間人口比率と飲食店密度の関係", desc: "千代田区は住民1,000人あたり飲食店45件。相関係数0.87の強い関係を検証します。" },
  { slug: "library-child-ratio-analysis", date: "2026-09-24", title: "図書館の充実度と子供の割合に関係はあるか", desc: "図書館1館あたりの人口と子供の割合を検証。相関係数0.06のほぼ無関係な結果に。" },
  { slug: "single-household-crime-analysis", date: "2026-09-23", title: "単身世帯率と犯罪率の関係", desc: "東京都は単身世帯率1位なのに犯罪率は7位。相関係数0.38の意外な関係を検証します。" },
  { slug: "daycare-birthrate-analysis", date: "2026-09-23", title: "保育園の数と出生率の関係", desc: "「保育園を増やせば出生率が上がる」は本当か。相関係数0.33の実態を検証します。" },
  { slug: "corporate-growth-analysis", date: "2026-09-18", title: "新設法人ランキング分析", desc: "渋谷区が純増4,428件で1位、最下位は宇都宮市。新設法人の純増数(新設-閉鎖)を全国の市区町村で分析します。" },
  { slug: "real-estate-single-household-analysis", date: "2026-09-14", title: "地価が高い自治体ほど単身世帯が多い", desc: "地価と単身世帯率の相関を分析。都心型と過疎型、中身の違いも解説します。" },
  { slug: "real-estate-price-analysis", date: "2026-09-14", title: "不動産価格ランキング分析", desc: "実際の取引データで土地・マンション価格を分析。地価と人口密度の関係も検証します。" },
  { slug: "vacant-house-furusato-nozei-analysis", date: "2026-09-13", title: "空き家率とふるさと納税受入額の相関", desc: "相関はあるが因果ではない。人口規模という共通要因を検証します。" },
  { slug: "population-churn-analysis", date: "2026-09-13", title: "人口の入れ替わり率ランキング分析", desc: "転入超過率だけでは見えない、住民の入れ替わりの激しさを比較します。" },
  { slug: "furusato-nozei-finance-analysis", date: "2026-09-13", title: "ふるさと納税は財政力の弱い自治体を助けているか", desc: "受入額と財政力指数の相関を分析し、制度の実態を検証します。" },
  { slug: "furusato-nozei-analysis", date: "2026-09-13", title: "ふるさと納税 受入額ランキング分析", desc: "総務省の現況調査をもとに、受入額ランキングとお金の流れを分析します。" },
  { slug: "duplicate-municipality-names", date: "2026-09-13", title: "同じ名前の自治体は25組・57市町村｜府中市・伊達市など全国の重複地名一覧", desc: "全国1,740市区町村の名前を調べると、25組・57自治体で名前が重複していることが分かりました。「池田町」は北海道・福井県・長野県・岐阜県の4つに存在し、人口は10倍以上違います。" },
  { slug: "capital-elevation-analysis", date: "2026-09-13", title: "県庁所在地の標高ランキング｜1位は長野市371.5m、上位3市はすべて盆地だった", desc: "47都道府県庁所在地の標高ランキング。1位は長野市（371.5m）。上位3市（長野・甲府・山形）はいずれも盆地の都市です。なぜ盆地の県庁所在地が高いのかを地形から読み解きます。" },
  { slug: "near-million-cities", date: "2026-09-10", title: "90万人・80万人都市一覧", desc: "100万人に迫る「準百万都市」を人口順に一覧で比較できます。" },
  { slug: "traffic-accident-analysis", date: "2026-09-03", title: "交通事故発生件数ランキング分析", desc: "都道府県別の交通事故発生件数(人口10万人あたり)を分析。" },
  { slug: "crime-rate-analysis", date: "2026-09-03", title: "刑法犯認知件数ランキング分析", desc: "都道府県別の刑法犯認知件数(人口千人あたり)を分析。" },
  { slug: "prefecture-income-analysis", date: "2026-09-02", title: "都道府県別 平均年収ランキング分析", desc: "厚生労働省の賃金統計から都道府県別の推計年収を算出し、出生率・犯罪率・交通事故率との関係を分析。" },
  { slug: "bedroom-town-finance-analysis", date: "2026-08-24", title: "「豊かなベッドタウン」ランキング分析", desc: "昼夜間人口比率(職住近接度)と財政力指数を掛け合わせて分析。" },
  { slug: "regional-block-disparity-report", date: "2026-08-21", title: "地方ブロック格差レポート", desc: "全国1,741市区町村を8つの地方ブロックに集約して比較。" },
  { slug: "pharmacist-access-analysis", date: "2026-08-20", title: "薬剤師数ランキング分析", desc: "人口10万人あたりの薬剤師数を分析。" },
  { slug: "hospital-access-analysis", date: "2026-08-20", title: "病院数ランキング分析", desc: "人口10万人あたりの病院数を分析。" },
  { slug: "divorce-rate-analysis", date: "2026-08-20", title: "離婚率ランキング分析", desc: "人口千人あたりの離婚件数を分析。" },
  { slug: "dentist-access-analysis", date: "2026-08-17", title: "歯科医師数ランキング分析", desc: "人口10万人あたりの歯科医師数を分析。" },
  { slug: "young-family-attractiveness-index", date: "2026-08-15", title: "子育て世代吸引力指数", desc: "保育所定員・20代純移動率・婚姻率を組み合わせた独自の「子育て世代吸引力指数」を算出。" },
  { slug: "living-infrastructure-index", date: "2026-08-15", title: "生活基盤充実度指数", desc: "人口あたりの商業集積(小売・飲食店)、公民館数、空き家率を組み合わせた独自の「生活基盤充実度指数」を算出。" },
  { slug: "industry-diversity-index", date: "2026-08-15", title: "産業構造の多様性指数", desc: "第1次・第2次・第3次産業の就業者比率からハーフィンダール指数(産業集中度)を算出。" },
  { slug: "fiscal-health-composite", date: "2026-08-15", title: "財政健全度ランキング｜1位は愛知県飛島村、4指標で測る自治体の財政の強さ", desc: "財政力指数・経常収支比率・自主財源比率・実質公債費比率の4つの財政指標をZスコアで統合し、独自の「財政健全度スコア」を算出。1位は愛知県飛島村です。" },
  { slug: "elderly-support-composite", date: "2026-08-15", title: "高齢者支援体制スコア", desc: "高齢化率が近い自治体同士でも、医師数・老人ホーム定員・独居高齢者率を組み合わせた独自スコアで比較すると、支援体制には大きな差があることが…" },
  { slug: "education-expense-analysis", date: "2026-08-11", title: "教育費ランキング分析", desc: "住民一人あたりの教育費をランキング分析。" },
  { slug: "debt-service-ratio-analysis", date: "2026-08-11", title: "実質公債費比率ランキング分析", desc: "過去の借金返済の重さを示す実質公債費比率をランキング分析。" },
  { slug: "recycling-rate-analysis", date: "2026-08-10", title: "ごみのリサイクル率ランキング分析", desc: "大崎町はなぜ「日本一」と呼ばれるのか。" },
  { slug: "community-center-analysis", date: "2026-08-10", title: "公民館数ランキング分析", desc: "集落ごとに公民館がある町、長野県が上位を独占。" },
  { slug: "young-adult-migration-analysis", date: "2026-08-09", title: "20代純移動率ランキング分析", desc: "若者に選ばれる街、東京だけでなく大阪市の各区が上位に。" },
  { slug: "elderly-home-analysis", date: "2026-08-08", title: "高齢者施設数ランキング分析", desc: "旭川市が「福祉の街」と呼ばれる理由、東京23区が手薄になりがちな背景。" },
  { slug: "daytime-ratio-analysis", date: "2026-08-08", title: "昼夜間人口比率ランキング｜昼は夜の13.5倍・千代田区1,355%の理由と、最低67.1%のベッドタウン", desc: "昼夜間人口比率の全国ランキング。1位は千代田区の1,355%で、昼の人口は夜の13.5倍。最も低い七ヶ浜町は67.1%と、都心のオフィス街とベッドタウンの姿がくっきり分かれます。復興が進む福島の町という意外な顔ぶれも。令和2年（2020年）国勢調査のデータで分析します。" },
  { slug: "vacant-house-analysis", date: "2026-08-07", title: "空き家率ランキング分析", desc: "軽井沢町と夕張市、上位に並ぶ「性質の違う空き家」。" },
  { slug: "shopping-access", date: "2026-08-06", title: "買い物難民ランキング分析", desc: "過疎の山村より郊外ニュータウンが危ない、意外な実態。" },
  { slug: "restaurant-density", date: "2026-08-06", title: "飲食店密度ランキング分析", desc: "千代田区とベッドタウン、対極にある2つの街の姿。" },
  { slug: "marriage-rate-analysis", date: "2026-08-06", title: "婚姻率ランキング分析", desc: "同じ東京都でも、都心の区と郊外の市でここまで差が出る理由。" },
  { slug: "daycare-access", date: "2026-08-06", title: "保育園あたり子ども人口ランキング分析", desc: "人口20万人以上の都市で比較すると、東京23区と大阪府内の自治体で驚くほど差が開く。" },
  { slug: "balance-ratio-analysis", date: "2026-08-06", title: "経常収支比率ランキング分析", desc: "原発立地自治体はなぜ強く、夕張市はなぜ最下位なのか。" },
  { slug: "foreign-population", date: "2026-08-05", title: "外国人人口比率ランキング分析", desc: "1位は19%の長野県の農村。農業・製造業・都心という3パターン。" },
  { slug: "natural-change", date: "2026-08-03", title: "自然増減率ランキング分析", desc: "全国1740自治体中、自然増加はわずか34自治体だけ。" },
  { slug: "habitable-density", date: "2026-08-03", title: "可住地人口密度ランキング分析", desc: "三重県尾鷲市は「見た目より混んでいる」自治体だった。" },
  { slug: "welfare-aging", date: "2026-08-01", title: "民生費と高齢化率の意外な関係", desc: "相関係数-0.61。高齢化率が高いほど民生費比率が下がる理由。" },
  { slug: "school-crowding", date: "2026-07-31", title: "学校規模ランキング分析｜1校2,293人の町と、1校数十人の町の差", desc: "1校2293人のマンモス校の町と、21人の離島の小学校。" },
  { slug: "tax-composition", date: "2026-07-30", title: "財政の中身分析", desc: "地方税自主財源比率63.8%の村と1.7%の村、その差を解説。" },
  { slug: "industry-structure", date: "2026-07-29", title: "産業構造分析", desc: "農業の町・ものづくりの町・サービス業の町、3タイプを比較。" },
  { slug: "unemployment-analysis", date: "2026-07-28", title: "完全失業率ランキング分析", desc: "福岡県筑豊地方の旧産炭地がなぜ上位に並ぶのかを解説。" },
  { slug: "doctors-analysis", date: "2026-07-28", title: "医師数ランキング分析", desc: "医科大学の城下町が上位独占。医師ゼロの29町村の実態も解説。" },
  { slug: "child-finance", date: "2026-07-27", title: "子ども人口割合と財政力指数の関係", desc: "相関係数0.40。成田空港の町の財政力が強い理由を分析します。" },
  { slug: "density-finance", date: "2026-07-25", title: "人口密度と財政力指数の関係", desc: "相関係数0.73。過疎地なのに財政が豊かな自治体の理由を分析します。" },
  { slug: "household-aging-ushape", date: "2026-07-24", title: "単独世帯割合と高齢化率のU字関係", desc: "相関係数はほぼ0。それでも隠れているU字型の関係を分析します。" },
  { slug: "migration-child", date: "2026-07-21", title: "転入超過と子ども人口割合の関係", desc: "相関係数0.30。「人が集まる町」と「子育て世代が集まる町」の違いを分析します。" },
  { slug: "density-aging", date: "2026-07-14", title: "人口密度と高齢化率の相関分析", desc: "相関係数-0.72。それでも密集した高齢化都市がある理由を分析します。" },
  { slug: "aging-finance", date: "2026-07-03", title: "高齢化率と財政力指数の関係", desc: "相関係数-0.71。それでも財政が強い「例外」自治体を分析します。" },
  { slug: "aging-gap", date: "2026-06-19", title: "少子高齢化ギャップ分析", desc: "高齢化率が子ども人口割合を最大66.6ポイント上回る自治体を分析します。" },
  { slug: "prefecture-composite", date: "2026-05-22", title: "都道府県総合スコア", desc: "4指標を組み合わせて都道府県を比較・分析します。" },
  { slug: "population-finance", date: "2026-05-08", title: "人口規模と財政力の関係", desc: "大都市は本当に財政が強いのかをデータで分析します。" },
  { slug: "decline", date: "2026-04-24", title: "社会増減率分析", desc: "転入超過1位はなぜ人口847人の町なのかを分析します。" },
  { slug: "household-analysis", date: "2026-04-17", title: "単独世帯割合分析", desc: "都心と被災地、正反対の理由で1人暮らしが多い自治体を分析します。" },
  { slug: "finance-analysis", date: "2026-04-10", title: "財政力指数1位は飛島村2.02｜小さな村が上位に並ぶ理由とランキング分析", desc: "財政力指数ランキング1位は、愛知県・飛島村の2.02。なぜ大都市ではなく小さな自治体が上位に並ぶのか。原発・工場立地と自治体財政の関係を、全自治体のデータから分析します。" },
  { slug: "area-analysis", date: "2026-04-03", title: "面積ランキング分析", desc: "北海道と山間部の市町村が上位を占める理由を分析します。" },
  { slug: "density-analysis", date: "2026-03-27", title: "人口密度ランキング分析", desc: "なぜ東京都特別区が上位を独占するのかを分析します。" },
  { slug: "youngest-municipalities", date: "2026-03-13", title: "若い自治体ランキング", desc: "平均年齢が若い自治体を紹介します。" },
  { slug: "aging-top50", date: "2026-03-06", title: "高齢化率ランキング", desc: "高齢化率が高い自治体ランキングです。" },
  { slug: "child-top50", date: "2026-02-27", title: "子ども人口ランキング", desc: "子ども人口が多い自治体ランキングです。" },
  { slug: "population-concentration", date: "2026-02-20", title: "人口集中はどこで起きている？", desc: "都市への人口集中をデータから分析します。" },
  { slug: "million-cities", date: "2026-02-13", title: "100万人都市一覧【日本・2025年】全11市＋東京23区｜横浜・大阪・名古屋の人口ランキング", desc: "日本の100万人都市は11市と東京都特別区部(2025年国勢調査)。横浜市375万人・大阪市281万人・名古屋市235万人など全都市を一覧・ランキングで比較。100万人まであと5,154人の千葉市、2050年も100万人を保てる都市まで分析しました。" },
  { slug: "population-top50", date: "2026-02-06", title: "人口ランキングTOP50", desc: "人口が多い自治体をランキング形式で紹介します。" },
  { slug: "population-about", date: "2026-02-06", title: "人口とは？", desc: "人口データの見方や集計方法をわかりやすく解説します。" },
  { slug: "birth-rate", date: "2026-02-06", title: "出生率ランキング", desc: "出生率が高い自治体ランキングです。" },
];

/** 公開済みの記事だけ(予約日が来ていないものは除く)。公開日は予約日に置き換える */
export const articleEntries: ArticleEntry[] = ALL_ARTICLE_ENTRIES.filter((a) => isReleased(`/articles/${a.slug}`)).map((a) => ({
  ...a,
  date: releaseDate(`/articles/${a.slug}`, a.date),
}));

/** ランキングページの公開日(新着セクション用。追加したら先頭に1行足す) */
export type RankingEntry = {
  href: string;
  date: string;
  title: string;
  emoji: string;
};

const ALL_RANKING_ENTRIES: RankingEntry[] = [
  { href: "/ranking/agri", date: "2026-10-15", title: "農業産出額 市町村ランキング(米・果実・畜産・令和6年)", emoji: "🌾" },
  { href: "/ranking/mid-cities", date: "2026-10-15", title: "人口30万人以上の都市ランキング", emoji: "🏙️" },
  { href: "/ranking/smallest-cities", date: "2026-10-15", title: "人口が少ない市ランキング", emoji: "🏘️" },
  { href: "/ranking/icy-road-accident", date: "2026-10-02", title: "凍結・積雪路面の事故ランキング", emoji: "❄️" },
  { href: "/ranking/traffic-accident-city", date: "2026-10-02", title: "市区町村別 交通事故ランキング", emoji: "🚗" },
  { href: "/ranking/churn", date: "2026-10-01", title: "人口の入れ替わり率ランキング", emoji: "🔄" },
  { href: "/ranking/aging-gap", date: "2026-10-01", title: "少子高齢化ギャップランキング", emoji: "⚖️" },
  { href: "/ranking/large-cities", date: "2026-09-30", title: "人口50万人以上の都市ランキング", emoji: "🌆" },
  { href: "/ranking/corporate-growth", date: "2026-09-18", title: "新設法人純増数ランキング", emoji: "🏢" },
  { href: "/ranking/real-estate-price", date: "2026-09-14", title: "不動産価格ランキング", emoji: "🏠" },
  { href: "/ranking/capital-elevation", date: "2026-09-13", title: "県庁所在地 標高ランキング", emoji: "⛰️" },
  { href: "/ranking/furusato-nozei", date: "2026-09-13", title: "ふるさと納税受入額ランキング", emoji: "🎁" },
];

/** 公開済みのランキングだけ */
export const rankingEntries: RankingEntry[] = ALL_RANKING_ENTRIES.filter((r) => isReleased(r.href)).map((r) => ({
  ...r,
  date: releaseDate(r.href, r.date),
}));

export type FeedItem = {
  href: string;
  date: string;
  title: string;
  desc?: string;
  type: "記事" | "ランキング";
};

/** 記事とランキングを新しい順に混ぜた新着フィード */
export function getFeed(limit?: number): FeedItem[] {
  const items: FeedItem[] = [
    ...articleEntries.map((a) => ({
      href: `/articles/${a.slug}`,
      date: a.date,
      title: a.title,
      desc: a.desc,
      type: "記事" as const,
    })),
    ...rankingEntries.map((r) => ({
      href: r.href,
      date: r.date,
      title: r.title,
      type: "ランキング" as const,
    })),
  ].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return limit ? items.slice(0, limit) : items;
}

/** 記事だけを新しい順に返す。excludeSlug を渡すとその記事を除く */
export function getLatestArticles(limit: number, excludeSlug?: string) {
  return articleEntries
    .filter((a) => a.slug !== excludeSlug)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .slice(0, limit);
}

/** 公開から days 日以内なら true(ビルド時点で判定) */
export function isNew(date: string, days = 14, now: Date = new Date()): boolean {
  const t = new Date(`${date}T00:00:00+09:00`).getTime();
  return now.getTime() - t <= days * 24 * 60 * 60 * 1000 && now.getTime() >= t;
}

/** "2026-09-30" -> "9/30" */
export function formatMD(date: string): string {
  const [, m, d] = date.split("-");
  return `${Number(m)}/${Number(d)}`;
}
