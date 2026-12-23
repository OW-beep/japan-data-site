// ランキングページの MetricBox に渡す「データについて」情報を
// 一元管理するモジュール。出典・年度・対象範囲・除外条件などの
// 表記ゆれを防ぐため、ここに集約する。
//
// 出典の根拠は scripts/buildCities.ts のヘッダコメントに準拠。
// 多くの指標は e-Stat「社会・人口統計体系」市区町村データ
// (統計表ID: 0000020201、通称SSDSE-市区町村)から取得している。

import meta from "@/data/meta.json";

/** 財政力指数の年度。scripts/fetchFinanceIndex.ts が meta.json に書く。未取得の間は、従来の取得元(2018年度)の表示 */
const FINANCE_INDEX_YEAR = (meta as { financeIndexYear?: number }).financeIndexYear;

export type DataSource = {
  sourceName: string;
  dataYear: string;
  scope?: string;
  excluded?: string;
  notes?: string;
};

const SSDSE_BASE: Pick<DataSource, "sourceName" | "scope"> = {
  sourceName:
    "e-Stat「社会・人口統計体系」市区町村データ(統計表ID: 0000020201)",
  scope: "全国1,741市区町村",
};

export const dataSources: Record<string, DataSource> = {
  population: {
    ...SSDSE_BASE,
    dataYear: "2025年(令和7年国勢調査・確定値)",
    notes:
      "国勢調査は5年に1度の実施のため、直近1〜2年の急激な人口変動は反映されていない場合があります。",
  },
  aging: {
    ...SSDSE_BASE,
    dataYear: "2025年(令和7年国勢調査・確定値)",
  },
  child: {
    ...SSDSE_BASE,
    dataYear: "2025年(令和7年国勢調査・確定値)",
  },
  density: {
    ...SSDSE_BASE,
    dataYear: "2025年(令和7年国勢調査・確定値、面積は国土地理院データ)",
  },
  household: {
    ...SSDSE_BASE,
    dataYear: "2020年(令和2年国勢調査)",
  },
  "household-size": {
    ...SSDSE_BASE,
    dataYear: "2020年(令和2年国勢調査)",
  },
  "birth-rate": {
    sourceName:
      "厚生労働省「人口動態保健所・市区町村別統計」(e-Stat内「ファイル」区分で公開)",
    dataYear: "2018〜2022年の5年計",
    scope: "全国1,741市区町村",
    notes:
      "5年間の合計特殊出生率のため、直近単年の全国値(厚生労働省公表の年次値)とは算出方法が異なり、単純比較はできません。",
  },
  doctors: {
    ...SSDSE_BASE,
    dataYear: "2022年(医師・歯科医師・薬剤師統計)",
    scope: "全国1,740市区町村(2020年人口が0の双葉町を除く。分母の人口は2020年国勢調査)",
    notes:
      "医師の「勤務地」ベースの集計です。大学病院がある自治体に数値が集中しやすい点にご注意ください。",
  },
  "life-expectancy": {
    sourceName:
      "厚生労働省「市区町村別生命表」(e-Statのファイル提供で取得した公式Excelファイル)",
    dataYear: "令和2年(2020年)・2023年5月公表",
    scope: "全国1,887市区町村(政令指定都市の区を含む)",
    excluded:
      "東日本大震災の避難指示区域等の9町村(楢葉町・富岡町・川内村・大熊町・双葉町・浪江町・葛尾村・飯舘村・球磨村)は厚生労働省の対象外のため収録していません",
    notes:
      "人口規模の小さい自治体の死亡率を安定させるため、厚生労働省はベイズ推定を用いて算出しています。都道府県・全国の値は市区町村との比較のための「参考値」で、都道府県別生命表の公表値とは算出方法が異なります。値は公表ファイルの収録どおり小数第1位までです。",
  },
  dentist: {
    ...SSDSE_BASE,
    dataYear: "2022年(医師・歯科医師・薬剤師統計)",
  },
  pharmacist: {
    ...SSDSE_BASE,
    dataYear: "2022年(医師・歯科医師・薬剤師統計)",
    notes: "勤務地ベースの集計のため、病院・研究機関・薬局チェーン本部がある自治体に数値が集中しやすい点にご注意ください。",
  },
  hospital: {
    sourceName: "厚生労働省「医療施設調査」(e-Stat)",
    dataYear: "病院・診療所数は2023年、人口は令和7年国勢調査(確定値)",
    scope: "全国1,741市区町村",
    notes: "病院(20床以上)と診療所(20床未満)は統計上区別されています。人口が少ない自治体ほど、1施設の増減で人口あたり換算値が大きく変動する点にご注意ください。",
  },
  "light-car": {
    sourceName: "総務省「市町村税課税状況等の調」令和7年度(第21表 軽自動車税)",
    dataYear: "令和7年度課税(令和7年4月1日現在の台数)",
    scope: "人口3,000人以上の市町村・東京23区(政令指定都市は市全体で集計)",
    notes: "軽四輪の乗用・自家用の台数(賦課期日現在)を、人口で割った値です。普通車、軽貨物、営業用は含みません。軽自動車が多いことは、車の台数が多いことを意味しません。観光地などでは、レンタカーの台数が含まれている可能性があります。",
  },
  "taxable-income": {
    sourceName: "総務省「市町村税課税状況等の調」令和7年度(第11表)",
    dataYear: "令和7年度課税(令和6年中の所得にもとづく)",
    scope: "人口3,000人以上の市町村・東京23区(政令指定都市は市全体で集計。区ごとの値はありません)",
    notes: "課税対象所得は、総所得金額等と、分離課税の譲渡所得、株式等の譲渡所得・配当所得などを合計した金額で、所得控除の前の額です。住民税は1月1日の住所の市町村で課税されるため、勤務地ではなく、住んでいる場所の統計です。年収(収入)とは異なります。",
  },
  finance: {
    sourceName: "総務省「地方財政状況調査」(e-Stat)",
    dataYear: FINANCE_INDEX_YEAR
      ? `${FINANCE_INDEX_YEAR}年度決算(3か年平均)`
      : "2018年度決算(3か年平均。取得元のe-Statの表が2018年度までのため。更新作業中)",
    scope: "全国1,741市区町村",
  },
  "balance-ratio": {
    sourceName: "総務省「地方財政状況調査」(e-Stat)",
    dataYear: "2022年度決算",
    scope: "全国1,741市区町村",
  },
  "tax-ratio": {
    sourceName: "総務省「地方財政状況調査」(e-Stat)",
    dataYear: "2022年度決算",
    scope: "全国1,741市区町村",
  },
  "debt-service-ratio": {
    sourceName: "総務省「地方財政状況調査」(e-Stat)",
    dataYear: "2022年度決算(3か年平均)",
    scope: "全国1,741市区町村",
    notes:
      "3か年平均で算出される指標のため、単年の決算数値からは直接計算できません。",
  },
  "education-expense": {
    sourceName: "総務省「地方財政状況調査」(e-Stat)",
    dataYear: "2022年度決算",
    scope: "人口3,000人以上の市区町村",
    excluded: "人口3,000人未満の自治体(数値が不安定になるため)",
  },
  "welfare-ratio": {
    sourceName: "総務省「地方財政状況調査」(e-Stat)",
    dataYear: "2022年度決算",
    scope: "全国1,741市区町村",
  },
  decline: {
    sourceName: "総務省「住民基本台帳人口移動報告」",
    dataYear: "2023年",
    scope: "全国1,741市区町村",
    notes:
      "転入・転出による社会増減のみを示す指標で、出生・死亡による自然増減は含みません。",
  },
  "natural-change": {
    ...SSDSE_BASE,
    dataYear: "出生数・死亡数は2023年、人口は令和7年国勢調査(確定値)",
    notes: "出生数・死亡数による自然増減のみを示し、転入・転出は含みません。",
  },
  area: {
    sourceName: "国土地理院「全国都道府県市区町村別面積調」",
    dataYear: "2026年(令和8年)",
    scope: "全国1,741市区町村",
  },
  "large-cities": {
    sourceName:
      "e-Stat「社会・人口統計体系」市区町村データ(統計表ID: 0000020201)、面積は国土地理院「全国都道府県市区町村別面積調」",
    dataYear: "人口・高齢化率は2025年(令和7年国勢調査・確定値)、面積は令和8年",
    scope: "人口50万人以上の市・特別区",
    excluded: "政令指定都市の区、東京都特別区部(23区の合計値)は順位から除外",
    notes:
      "国勢調査は5年に1度の実施のため、直近の人口変動は反映されていません。政令指定都市の区分は本ページ作成時点のものです。",
  },
  "community-center": {
    sourceName:
      "e-Stat「社会・人口統計体系」G 文化・スポーツ・市区町村データ(統計表ID: 0000020207)",
    dataYear: "2021年度(社会教育調査、3年ごと実施)",
    scope: "全国1,741市区町村",
  },
  daycare: {
    sourceName:
      "統計センター SSDSE-市区町村(SSDSE-A)。元データは社会福祉施設等調査",
    dataYear: "保育所等数は2023年、子ども人口は令和7年国勢調査(確定値)",
    scope: "全国1,741市区町村",
  },
  "daytime-ratio": {
    sourceName:
      "総務省統計局「令和2年国勢調査」従業地・通学地集計(統計表ID: 0004003060)",
    dataYear: "2020年(令和2年国勢調査)",
  },
  decrease: {
    ...SSDSE_BASE,
    dataYear: "2025年(令和7年国勢調査・確定値)",
    notes:
      "人口ランキングと同じ国勢調査人口を、少ない順に並べ替えたものです。",
  },
  "elderly-home": {
    sourceName:
      "e-Stat「社会・人口統計体系」J 福祉・市区町村データ(統計表ID: 0000020210)",
    dataYear: "施設数は2023年度、高齢者人口は令和7年国勢調査(確定値)",
    scope: "全国1,741市区町村",
    notes:
      "介護老人福祉施設・養護老人ホーム・有料老人ホームの合算値です。",
  },
  "foreign-population": {
    sourceName: "統計センター SSDSE-市区町村(SSDSE-A)",
    dataYear: "2020年(令和2年国勢調査)",
    scope: "全国1,741市区町村",
  },
  "habitable-density": {
    sourceName:
      "統計センター SSDSE-市区町村(SSDSE-A)。可住地面積は国土地理院データに基づく",
    dataYear: "人口は2025年(令和7年国勢調査・確定値)、可住地面積は2024年(SSDSE-A-2026年版)",
    scope: "全国1,741市区町村",
    notes:
      "総面積から山地・湖沼等を除いた「可住地面積」を分母に用いており、単純な人口密度(総面積ベース)とは数値が異なります。",
  },
  library: {
    ...SSDSE_BASE,
    dataYear: "2021年度(社会教育調査、3年ごと実施)",
  },
  manufacturing: {
    ...SSDSE_BASE,
    dataYear: "2020年(令和2年国勢調査、産業別就業者数)",
  },
  "marriage-rate": {
    ...SSDSE_BASE,
    dataYear: "婚姻件数は2023年、人口は令和7年国勢調査(確定値)",
  },
  "divorce-rate": {
    ...SSDSE_BASE,
    dataYear: "離婚件数は2023年、人口は令和7年国勢調査(確定値)",
    notes: "人口規模の小さい自治体では、件数の増減で数値が大きく振れやすい点にご注意ください。",
  },
  "recycling-rate": {
    sourceName:
      "e-Stat「社会・人口統計体系」H 居住・市区町村データ(統計表ID: 0000020208)、元データは一般廃棄物処理事業実態調査",
    dataYear: "2024年度",
    scope: "対象1,716市区町村(東京23区は個別値なし、0.0%の2団体は対象外)",
  },
  restaurant: {
    sourceName: "統計センター SSDSE-市区町村(SSDSE-A)、元データは経済センサス",
    dataYear: "飲食店数は2021年(経済センサス)、人口は令和2年国勢調査",
    scope: "全国1,741市区町村",
  },
  "retail-access": {
    sourceName:
      "統計センター SSDSE-市区町村(SSDSE-A、小売店数)＋e-Stat「社会・人口統計体系」(高齢者人口)",
    dataYear: "小売店数は2021年(経済センサス)、人口は令和2年国勢調査",
    scope: "全国1,741市区町村",
    notes:
      "小売店の「実際の距離・アクセスのしやすさ」ではなく、人口あたりの店舗数から算出した簡易的な指標です。",
  },
  "retail-store": {
    sourceName: "統計センター SSDSE-市区町村(SSDSE-A)、元データは経済センサス",
    dataYear: "小売店数は2021年(経済センサス)、人口は令和2年国勢調査",
    scope: "全国1,741市区町村",
    notes: "売场面積1,000平方メートル以上の大型店のみを集計対象としています。",
  },
  "school-crowding": {
    ...SSDSE_BASE,
    dataYear: "小学校数は2024年、子ども人口は令和7年国勢調査(確定値)",
  },
  unemployment: {
    sourceName: "統計センター SSDSE-市区町村(SSDSE-A)、元データは国勢調査(就業状態等基本集計)",
    dataYear: "2020年(令和2年国勢調査)",
    scope: "全国1,741市区町村",
  },
  "vacant-house": {
    sourceName: "総務省統計局「令和5年住宅・土地統計調査」",
    dataYear: "2023年(令和5年)",
    scope: "市・区、および人口1万5千人以上の町村",
    excluded: "人口1万5千人未満の町村(調査の公表方針により対象外)",
  },
  churn: {
    sourceName: "総務省「住民基本台帳人口移動報告」",
    dataYear: "転入者数・転出者数は住民基本台帳人口移動報告、人口は令和2年国勢調査",
    scope: "人口1,000人以上の市区町村",
    excluded: "人口1,000人未満の自治体(母数が小さく数値が不安定なため)",
    notes:
      "転入者数・転出者数には同一市区町村内の移動は含みません。入れ替わり率は人口の増減(社会増減)とは別の指標です。",
  },
  "aging-gap": {
    ...SSDSE_BASE,
    dataYear: "2025年(令和7年国勢調査・確定値)",
    notes: "高齢化率から子ども人口割合(0〜14歳)を引いた値です。",
  },
  "traffic-accident-city": {
    sourceName:
      "警察庁「交通事故統計情報のオープンデータ」(令和7年 本票)、人口は総務省統計局「国勢調査」",
    dataYear: "事故件数は令和7年(2025年)、人口は令和7年国勢調査(確定値)",
    scope: "人口1万人以上の市区町村",
    excluded:
      "人口1万人未満の自治体(人口が少なく、通過する車の影響が大きく出るため)。物損事故は含みません。",
    notes:
      "事故は発生した場所の自治体で数えており、その自治体に住む人の事故とは限りません。政令指定都市の区は市に合算しています。",
  },
  "icy-road-accident": {
    sourceName: "警察庁「交通事故統計情報のオープンデータ」(令和7年 本票)",
    dataYear: "令和7年(2025年)",
    scope: "人身事故が50件以上の市区町村",
    excluded: "人身事故が50件未満の自治体(割合が不安定になるため)。物損事故は含みません。",
    notes:
      "路面状態が「舗装-凍結」または「舗装-積雪」の人身事故を数えています。政令指定都市の区は市に合算しています。",
  },
  "young-adult-migration": {
    sourceName:
      "総務省統計局「住民基本台帳人口移動報告」年齢階級別集計(統計表ID: 0003419945)",
    dataYear: "2025年(データが薄い場合は2024年で補完)",
    scope: "全国1,741市区町村",
    notes: "20〜29歳の転入超過数を合算した値です。",
  },
};
