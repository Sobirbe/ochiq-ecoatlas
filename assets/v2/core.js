/* EcoAtlas 2.0 prototype: shared core for the atlas and territory
   pages. Data loading, names, units, periods and number formats come
   from assets/app.js (window.OE) so both versions read one source.
   Row order in X: uz-Latn, uz-Cyrl, kaa (draft), ru, en. */
(() => {
"use strict";
const OE = window.OE, T = OE.T, LANG = OE.LANG, esc = OE.esc;
const LI = {uz: 0, "uz-Cyrl": 1, kaa: 2, ru: 3, en: 4}[LANG];
const X = {
  nav_over: ["Umumiy", "Умумий", "Ulıwma", "Обзор", "Overview"],
  nav_atlas: ["Atlas", "Атлас", "Atlas", "Атлас", "Atlas"],
  nav_terr: ["Hududlar", "Ҳудудлар", "Aymaqlar", "Территории", "Territories"],
  nav_data: ["Maʼlumotlar", "Маълумотлар", "Maǵlıwmatlar", "Данные", "Data"],
  nav_about: ["Loyiha", "Лойиҳа", "Joybar", "О проекте", "About"],
  t_climate: ["Iqlim", "Иқлим", "Klimat", "Климат", "Climate"],
  t_water: ["Suv", "Сув", "Suw", "Вода", "Water"],
  t_air: ["Havo", "Ҳаво", "Hawa", "Воздух", "Air"],
  t_land: ["Yer va tuproq", "Ер ва тупроқ", "Jer hám topıraq", "Земля и почвы", "Land and soil"],
  t_bio: ["Örmon va tabiat", "Ўрмон ва табиат", "Orman hám tábiyat", "Лес и природа", "Forest and nature"],
  t_risk: ["Xavflar", "Хавфлар", "Qáwipler", "Риски", "Risks"],
  t_context: ["Geografiya", "География", "Geografiya", "География", "Geography"],
  f_precip: ["Yoğingarçilik", "Ёғингарчилик", "Jawın-shashın", "Осадки", "Precipitation"],
  f_temp: ["Havo harorati", "Ҳаво ҳарорати", "Hawa temperaturası", "Температура воздуха", "Air temperature"],
  f_et0: ["Buğlaniş (ET₀)", "Буғланиш (ET₀)", "Puwlanıw (ET₀)", "Испаряемость (ET₀)", "Evapotranspiration (ET₀)"],
  f_extr: ["Yoğin ekstremallari", "Ёғин экстремаллари", "Jawın ekstremalları", "Экстремумы осадков", "Precipitation extremes"],
  f_koppen: ["Iqlim sinfi", "Иқлим синфи", "Klimat klası", "Класс климата", "Climate class"],
  f_surface: ["Yer usti suvlari", "Ер усти сувлари", "Jer ústi suwları", "Поверхностные воды", "Surface water"],
  f_lakes: ["Köl va suv omborlari", "Кўл ва сув омборлари", "Kól hám suw qoymaları", "Озёра и водохранилища", "Lakes and reservoirs"],
  f_soilm: ["Tuproq namligi", "Тупроқ намлиги", "Topıraq ıǵallıǵı", "Влажность почвы", "Soil moisture"],
  f_dust: ["Çang va aerozol", "Чанг ва аэрозоль", "Shań hám aerozol", "Пыль и аэрозоль", "Dust and aerosol"],
  f_cover: ["Yer qoplami", "Ер қоплами", "Jer qaplaması", "Земной покров", "Land cover"],
  f_trees: ["Daraxt qoplami", "Дарахт қоплами", "Terek qaplaması", "Древесный покров", "Tree cover"],
  f_flood: ["Toşqin xavfi", "Тошқин хавфи", "Tasqın qáwpi", "Опасность паводков", "Flood hazard"],
  f_relief: ["Relyef", "Рельеф", "Relef", "Рельеф", "Relief"],
  f_eco: ["Ekoregion", "Экорегион", "Ekoregion", "Экорегион", "Ecoregion"],
  variant: ["Variant", "Вариант", "Variant", "Вариант", "Version"],
  lvl_d: ["Tumanlar", "Туманлар", "Rayonlar", "Районы", "Districts"],
  lvl_r: ["Viloyatlar", "Вилоятлар", "Wálayatlar", "Регионы", "Regions"],
  level: ["Daraja", "Даража", "Dáreje", "Уровень", "Level"],
  find: ["Tuman yoki viloyatni toping", "Туман ёки вилоятни топинг", "Rayon yamasa wálayattı tabıń", "Найти район или регион", "Find a district or region"],
  uz: ["Özbekiston", "Ўзбекистон", "Ózbekstan", "Узбекистан", "Uzbekistan"],
  med_d: ["Tumanlar medianasi", "Туманлар медианаси", "Rayonlar medianası", "Медиана районов", "District median"],
  med_r: ["Viloyatlar medianasi", "Вилоятлар медианаси", "Wálayatlar medianası", "Медиана регионов", "Region median"],
  med_n: ["{n} tuman medianasi", "{n} туман медианаси", "{n} rayon medianası", "медиана {n} районов", "median of {n} districts"],
  sum_n: ["{n} tuman yiğindisi", "{n} туман йиғиндиси", "{n} rayon jıyındısı", "сумма {n} районов", "total of {n} districts"],
  mode_n: ["{n} tumanda eng köp uçraydi", "{n} туманда энг кўп учрайди", "{n} rayonda eń kóp ushırasadı", "чаще всего в {n} районах", "most common in {n} districts"],
  highest: ["Eng yuqori", "Энг юқори", "Eń joqarı", "Самые высокие", "Highest"],
  lowest: ["Eng past", "Энг паст", "Eń tómen", "Самые низкие", "Lowest"],
  rank: ["Kattaligi böyiça {n} tadan {r}-örin", "Катталиги бўйича {n} тадан {r}-ўрин", "Úlkenligi boyınsha {n} ishinen {r}-orın", "{r}-е место из {n} по величине", "{r} of {n}, highest first"],
  norank: ["Aniqligi past: tumanlarni reytinglaş uçun emas.", "Аниқлиги паст: туманларни рейтинглаш учун эмас.", "Anıqlıǵı tómen: rayonlardı reytinglew ushın emes.", "Точность низкая: не для рейтинга районов.", "Too coarse to rank districts."],
  open: ["Profilni oçiş", "Профилни очиш", "Profildi ashıw", "Открыть профиль", "Open profile"],
  clear: ["Tanlovni bekor qiliş", "Танловни бекор қилиш", "Tańlawdı biykarlaw", "Снять выбор", "Clear selection"],
  save: ["Şu qatlamni CSV qilib saqlaş", "Шу қатламни CSV қилиб сақлаш", "Usı qatlamdı CSV etip saqlaw", "Сохранить слой в CSV", "Save this layer as CSV"],
  section: ["Har bir ustun — bitta tuman, pastdan yuqoriga tartiblangan", "Ҳар бир устун — битта туман, пастдан юқорига тартибланган", "Hár bir baǵana — bir rayon, tómennen joqarıǵa tártiplengen", "Каждый столбец — один район, от меньшего к большему", "Each bar is one district, lowest to highest"],
  section_r: ["Har bir ustun — bitta viloyat, pastdan yuqoriga tartiblangan", "Ҳар бир устун — битта вилоят, пастдан юқорига тартибланган", "Hár bir baǵana — bir wálayat, tómennen joqarıǵa tártiplengen", "Каждый столбец — один регион, от меньшего к большему", "Each bar is one region, lowest to highest"],
  section_c: ["Tumanlar soni sinflar böyiça", "Туманлар сони синфлар бўйича", "Rayonlar sanı klasslar boyınsha", "Число районов по классам", "Number of districts in each class"],
  regional_only: ["Faqat viloyat darajasida eʼlon qilingan.", "Фақат вилоят даражасида эълон қилинган.", "Tek wálayat dárejesinde járiyalanǵan.", "Публикуется только по регионам.", "Published for regions only."],
  national_only: ["Faqat mamlakat darajasida, xaritada körsatilmaydi", "Фақат мамлакат даражасида, харитада кўрсатилмайди", "Tek mámleket dárejesinde, kartada kórsetilmeydi", "Только по стране, на карте не показывается", "National only, not mapped"],
  no_data: ["maʼlumot yöq", "маълумот йўқ", "maǵlıwmat joq", "нет данных", "no data"],
  official: ["rasmiy statistika", "расмий статистика", "rásmiy statistika", "официальная статистика", "official statistics"],
  satellite: ["sunʼiy yöldoş maʼlumoti", "сунъий йўлдош маълумоти", "jasalma joldas maǵlıwmatı", "спутниковые данные", "satellite-derived"],
  modelled: ["model bahosi", "модель баҳоси", "model bahası", "модельная оценка", "modelled"],
  calculated: ["hisoblangan", "ҳисобланган", "esaplanǵan", "расчётные данные", "calculated"],
  stands: ["Mamlakat fonida ajralib turadi", "Мамлакат фонида ажралиб туради", "Mámleket fonında ajıralıp turadı", "Чем выделяется на фоне страны", "Where it differs most from the country"],
  above: ["tumanlarning {p}% dan yuqori", "туманларнинг {p}% дан юқори", "rayonlardıń {p}% inen joqarı", "выше, чем у {p}% районов", "higher than {p}% of districts"],
  below: ["tumanlarning {p}% dan past", "туманларнинг {p}% дан паст", "rayonlardıń {p}% inen tómen", "ниже, чем у {p}% районов", "lower than {p}% of districts"],
  col_ind: ["Körsatkiç", "Кўрсаткич", "Kórsetkish", "Показатель", "Indicator"],
  col_val: ["Qiymat", "Қиймат", "Mánis", "Значение", "Value"],
  col_dist: ["Mamlakatdagi örni", "Мамлакатдаги ўрни", "Mámlekettegi ornı", "Место в стране", "Place in the country"],
  col_med: ["Mamlakat medianasi", "Мамлакат медианаси", "Mámleket medianası", "Медиана страны", "National median"],
  col_trend: ["Yillar böyiça", "Йиллар бўйича", "Jıllar boyınsha", "По годам", "Over time"],
  pop: ["Aholi", "Аҳоли", "Xalıq", "Население", "Population"],
  area: ["Maydon", "Майдон", "Maydan", "Площадь", "Area"],
  elev: ["Örtaça balandlik", "Ўртача баландлик", "Ortasha biyiklik", "Средняя высота", "Mean elevation"],
  janjul: ["Yanvar / iyul", "Январь / июль", "Yanvar / iyul", "Январь / июль", "January / July"],
  each: ["Şu hududdagi tumanlar", "Шу ҳудуддаги туманлар", "Usı aymaqtaǵı rayonlar", "Районы этого региона", "Districts in this region"],
  dark_r: ["Töq ustunlar — şu viloyat tumanlari", "Тўқ устунлар — шу вилоят туманлари", "Qara baǵanalar — usı wálayat rayonları", "Тёмные столбцы — районы этого региона", "Dark bars are districts of this region"],
  dark_d: ["Töq ustun — şu tuman", "Тўқ устун — шу туман", "Qara baǵana — usı rayon", "Тёмный столбец — этот район", "The dark bar is this district"],
  on_atlas: ["Atlasda oçiş", "Атласда очиш", "Atlasta ashıw", "Открыть в атласе", "Open in the atlas"],
  region_val: ["viloyat qiymati, tumanniki emas", "вилоят қиймати, туманники эмас", "wálayat mánisi, rayondiki emes", "значение региона, не района", "value of the region, not the district"],
  src_zero: ["Manbada barça yillar uçun 0 körsatilgan.", "Манбада барча йиллар учун 0 кўрсатилган.", "Derekte barlıq jıllar ushın 0 kórsetilgen.", "Источник указывает 0 за все годы.", "The source reports 0 for every year."],
  zoom_in: ["Yaqinlaştiriş", "Яқинлаштириш", "Jaqınlastırıw", "Приблизить", "Zoom in"],
  zoom_out: ["Uzoqlaştiriş", "Узоқлаштириш", "Uzaqlastırıw", "Отдалить", "Zoom out"],
  whole: ["Butun mamlakat", "Бутун мамлакат", "Pútkil mámleket", "Вся страна", "Whole country"],
  more_nav: ["Boşqa bölimlar", "Бошқа бўлимлар", "Basqa bólimler", "Другие разделы", "Other sections"],
  tr_change: ["{a}–{b} yillarda özgariş: {v}", "{a}–{b} йилларда ўзгариш: {v}", "{a}–{b} jıllardaǵı ózgeris: {v}", "Изменение за {a}–{b} гг.: {v}", "Change {a}–{b}: {v}"],
  tr_slope: ["Yiliga örtaça {v} (Teyl–Sen usuli)", "Йилига ўртача {v} (Тейл–Сен усули)", "Jılına ortasha {v} (Teyl–Sen usılı)", "В среднем {v} в год (метод Тейла — Сена)", "{v} per year (Theil–Sen)"],
  tr_up: ["Statistik işonçli ösiş", "Статистик ишончли ўсиш", "Statistikalıq isenimli ósiw", "Статистически значимый рост", "Statistically clear increase"],
  tr_down: ["Statistik işonçli kamayiş", "Статистик ишончли камайиш", "Statistikalıq isenimli kemeyiw", "Статистически значимое снижение", "Statistically clear decrease"],
  tr_none: ["Aniq trend yöq", "Аниқ тренд йўқ", "Anıq trend joq", "Явного тренда нет", "No clear trend"],
  tr_test: ["{t} (Mann–Kendall testi, p {p})", "{t} (Манн–Кендалл тести, p {p})", "{t} (Mann–Kendall testi, p {p})", "{t} (тест Манна — Кендалла, p {p})", "{t} (Mann–Kendall test, p {p})"],
  tr_short: ["Trendni tekşiriş uçun yillar kam (kamida 10 ta kerak).", "Трендни текшириш учун йиллар кам (камида 10 та керак).", "Trendti tekseriw ushın jıllar az (keminde 10 kerek).", "Для проверки тренда мало лет (нужно не менее 10).", "Too few years to test for a trend (10 needed)."],
  rep: ["Hisobotlar", "Ҳисоботлар", "Esabatlar", "Отчёты", "Reports"],
  rep_make: ["Hisobot tayyorlaş (Word, PDF)", "Ҳисобот тайёрлаш (Word, PDF)", "Esabat tayarlaw (Word, PDF)", "Создать отчёт (Word, PDF)", "Make a report (Word, PDF)"],
  pm_caution: ["2019–2020-yillardagi keskin ösiş Jahon banki maʼlumotida tasdiqlanmagan: trendni ehtiyot bilan öqing.", "2019–2020 йиллардаги кескин ўсиш Жаҳон банки маълумотида тасдиқланмаган: трендни эҳтиёт билан ўқинг.", "2019–2020-jıllardaǵı keskin ósiw Jáhán banki maǵlıwmatında tastıyıqlanbaǵan: trendti itiyat penen oqıń.", "Резкий рост в 2019–2020 гг. не подтверждается данными Всемирного банка: читайте тренд с осторожностью.", "The sharp rise in 2019–2020 is not confirmed by World Bank data: read the trend with caution."],
  compare: ["Taqqoslaş", "Таққослаш", "Salıstırıw", "Сравнить", "Compare"],
};
const x = (k, v = {}) => (X[k] ? X[k][LI] : T(k))
  .replace(/\{(\w+)\}/g, (_, n) => v[n] ?? "");

/* Themes and merged families proposed in the consultation. Every one
   of the 75 series appears exactly once (checked in the console). */
const N = "cmip6_precipitation_", H = "cmip6_highresmip_precip_extreme_";
const THEMES = [
  {id: "climate", ramp: ["#f8ebc8", "#f0c67c", "#df9345", "#b9591f", "#7f2f10"], fam: [
    ["summer_lst_population_weighted"], ["climatic_water_deficit"],
    ["f_precip", "chelsa_precipitation_january_1981_2010", "chelsa_precipitation_july_1981_2010",
      "era5_precipitation_normal_1991_2020_point", "era5_precipitation_annual_point",
      N + "annual_historical_1995_2014_nex", N + "annual_2041_2060_ssp245_nex", N + "annual_2041_2060_ssp585_nex",
      N + "change_pct_2041_2060_vs_1995_2014_ssp245_nex", N + "change_pct_2041_2060_vs_1995_2014_ssp585_nex",
      N + "change_2041_2060_vs_1995_2014_ssp245_nex", N + "change_2041_2060_vs_1995_2014_ssp585_nex"],
    ["f_temp", "chelsa_temperature_july_1981_2010", "chelsa_temperature_january_1981_2010",
      "era5_air_temperature_mean_annual_point_context"],
    ["f_et0", "era5_reference_evapotranspiration_et0_normal_1991_2020_point",
      "era5_reference_evapotranspiration_et0_annual_point"],
    ["f_extr", H + "max_dry_spell_historical_1995_2014_point", H + "max_dry_spell_2031_2050_rcp85like_point",
      H + "rx1day_historical_1995_2014_point", H + "rx1day_2031_2050_rcp85like_point",
      H + "days_gt20mm_historical_1995_2014_point", H + "days_gt20mm_2031_2050_rcp85like_point"],
    ["f_koppen", "koppen_geiger_dominant_class_1991_2020", "koppen_geiger_dominant_class_2041_2070_ssp245",
      "koppen_geiger_dominant_class_share_1991_2020", "koppen_geiger_dominant_class_share_2041_2070_ssp245"]]},
  {id: "water", ramp: ["#e2eef2", "#aed0de", "#6da9c4", "#2f7a9c", "#0f4a69"], fam: [
    ["baseline_water_stress"],
    ["f_surface", "surface_water_permanent_share", "surface_water_extent_share"],
    ["f_lakes", "lake_reservoir_area_share_hydrolakes", "lake_reservoir_count_hydrolakes"],
    ["f_soilm", "era5_soil_moisture_0_7cm_annual_point", "era5_soil_moisture_7_28cm_annual_point"],
    ["groundwater_storage_anomaly_g3p"], ["aral_sea_remaining_water_area_kravtsova_2005"],
    ["aral_sea_remaining_water_area_chang_2025"], ["aral_exposed_bed_area"]]},
  {id: "air", ramp: ["#efe6ef", "#cfb3d2", "#a77bae", "#784884", "#472153"], fam: [
    ["pm25_exposure_population_weighted"],
    ["f_dust", "cams_dust_concentration_mean_annual_point", "cams_dust_days_daily_mean_gt50ug_annual_point",
      "cams_dust_days_daily_mean_gt100ug_annual_point", "cams_aerosol_optical_depth_mean_annual_point"]]},
  {id: "land", ramp: ["#f2ecd8", "#d9c594", "#b8985a", "#8a6731", "#573c15"], fam: [
    ["land_degradation_share_sdg1531"], ["soil_salinity_share_ece_gt4"], ["soc_stock_0_30cm"],
    ["f_cover", "landcover_rangeland_share_esri", "landcover_bare_share_esri", "landcover_trees_share_esri",
      "landcover_water_share_esri", "landcover_flooded_vegetation_share_esri", "landcover_snow_ice_share_esri"]]},
  {id: "bio", ramp: ["#e6eed8", "#b6d099", "#7bac66", "#3f7f43", "#17502b"], fam: [
    ["vegetation_fraction_sentinel"], ["vegetation_change"],
    ["f_trees", "tree_cover_ge30_share_2000", "tree_cover_loss_share_2001_2025"],
    ["protected_areas"], ["forest_area"], ["biodiversity_intactness_msa"]]},
  {id: "risk", ramp: ["#fbeac0", "#f2c066", "#e08a3c", "#bb4a2a", "#7d1b1b"], fam: [
    ["f_flood", "flood_hazard_undefended_100y_area_share", "flood_hazard_undefended_10y_area_share",
      "flood_hazard_undefended_500y_area_share", "flood_hazard_undefended_100y_depth_ge1m_area_share"],
    ["flood_risk_score"], ["landslide_susceptibility_high_share"]]},
  {id: "context", ramp: ["#e8ece4", "#bfcabd", "#93a594", "#64796b", "#35493d"], fam: [
    ["population_context"], ["district_area_context"],
    ["f_relief", "elevation_mean_copernicus_dem_glo90", "elevation_min_copernicus_dem_glo90",
      "elevation_max_copernicus_dem_glo90", "slope_mean_250m_copernicus_dem_glo90",
      "slope_share_ge15deg_250m_copernicus_dem_glo90"],
    ["f_eco", "ecoregion_dominant_name", "ecoregion_dominant_share"]]},
];
for (const t of THEMES) t.fam = t.fam.map(f => /^f_/.test(f[0])
  ? {key: f[0], ids: f.slice(1)} : {ids: f});
const themeOf = id => THEMES.find(t => t.fam.some(f => f.ids.includes(id)));
const famOf = id => themeOf(id).fam.find(f => f.ids.includes(id));
const famName = f => f.key ? x(f.key) : OE.indLabel(OE.meta(f.ids[0]));
const DIVERGE = ["#8a5414", "#d2ab66", "#eceee4", "#86b8a4", "#1c6a55"];
const CATS = ["#d9c27a", "#d98a4a", "#8fb06a", "#7a9cc6", "#9b7ebd", "#4f7f78", "#b9a48c", "#c46f6f", "#5b7fa6"];
const KOP = {BWh: "#c9572b", BWk: "#e3c98f", BSh: "#dd9a4e", BSk: "#c5c787", Csa: "#7fa86a", Dsa: "#8f7fb5", Dsb: "#7793b8", Dsc: "#56779c", ET: "#dfe5e8"};
const isChange = m => /_change/.test(m.id) || m.id === "vegetation_change";
const NATIONAL = ["national_context", "aral_window_context"];
const isNational = m => NATIONAL.includes(m.spatial_support);
const isRegional = m => m.spatial_support === "regional_context";
const isSum = m => m.id === "population_context" || m.id === "district_area_context";
const kind = m => m.quality_flag === "official" || m.measurement_type === "measured" ? "official"
  : m.measurement_type === "satellite_derived" ? "satellite"
  : m.measurement_type === "modelled_estimate" || /^koppen/.test(m.id) ? "modelled" : "calculated";
const periodKind = (m, when) => { const p = String(when || OE.periodOf(m)), k = x(kind(m));
  return p.toLowerCase().includes(OE.LANG === "en" ? "modelled" : k.toLowerCase()) ? p : `${p}, ${k}`; };
const median = OE.median;
const yearsOf = s => [...new Set(Object.keys(s.values || {})
  .flatMap(c => OE.points(s, c).map(p => String(p[0]))).filter(y => /^\d{4}$/.test(y)))].sort();
const at = (s, code, y) => {
  const p = OE.points(s, code);
  const hit = y ? p.find(q => String(q[0]) === String(y)) : p[p.length - 1];
  return hit ? hit[1] : null;
};
const regions = () => OE.names().regions.map(r => r.code);
/* Value of a region: its published value, or a labelled summary of its
   districts. A regional value is never passed down to a district. */
function regionValue(m, s, r, y) {
  if (isRegional(m)) return {v: at(s, r, y), how: "regional"};
  const vs = [...OE.groupValues(m, s, y || null)].filter(([k]) => k.startsWith(r))
    .map(e => e[1]).filter(v => v != null);
  if (!vs.length) return {v: null, how: "none", n: 0};
  if (OE.isCategorical(m)) {
    const c = {}; vs.forEach(v => c[v] = (c[v] || 0) + 1);
    return {v: Object.entries(c).sort((a, b) => b[1] - a[1])[0][0], how: "mode_n", n: vs.length};
  }
  const n = OE.names().districts.filter(d => d.region_code === r).length;
  return isSum(m) ? {v: vs.reduce((a, b) => a + b, 0), how: "sum_n", n}
    : {v: median(vs), how: "med_n", n: vs.length};
}
function valuesFor(m, s, level, y) {
  if (level === "r" || isRegional(m))
    return new Map(regions().map(r => [r, regionValue(m, s, r, y).v]).filter(e => e[1] != null));
  return new Map([...OE.groupValues(m, s, y || null)].filter(e => e[1] != null));
}
/* Five classes. Quantile breaks are pooled over all years, so a colour
   means the same thing when the year changes. */
function scaleFor(m, s, level) {
  const ramp = themeOf(m.id).ramp;
  if (OE.isCategorical(m)) {
    const cs = [...new Set([...OE.groupValues(m, s)].map(e => e[1]))].filter(v => v != null).sort();
    return {cat: cs, of: v => KOP[v] || CATS[cs.indexOf(v)] || "#fff"};
  }
  const ys = yearsOf(s), all = [];
  for (const y of ys.length ? ys : [null]) all.push(...valuesFor(m, s, level, y).values());
  all.sort((a, b) => a - b);
  let colors = ramp, breaks;
  if (isChange(m) && all[0] < 0 && all[all.length - 1] > 0) {
    const q = [...all].map(Math.abs).sort((a, b) => a - b);
    const lo = q[Math.floor(q.length * .3)], hi = q[Math.floor(q.length * .75)];
    colors = DIVERGE; breaks = [-hi, -lo, lo, hi];
  } else {
    breaks = [1, 2, 3, 4].map(i => all[Math.min(all.length - 1, Math.floor(i * all.length / 5))]);
  }
  const uniq = [...new Set(breaks)].filter(b => b > all[0] || colors === DIVERGE);
  if (uniq.length < breaks.length)
    colors = uniq.length ? [colors[0], ...uniq.map((_, i) => colors[4 - uniq.length + 1 + i])] : [colors[2]];
  return {breaks: uniq, colors, lo: all[0], hi: all[all.length - 1],
    of: v => { if (v == null) return null; let i = 0; while (i < uniq.length && v >= uniq[i]) i++; return colors[i]; }};
}
const unitOf = m => OE.isCategorical(m) ? "" : OE.unitLabel(m);
const fmt = (m, v) => v == null ? "—" : OE.fmtInd(m, v).replace(/^-/, "−");
const nameOf = code => code.length === 4 ? OE.regionName(code)
  : code.split("+").map(c => OE.districtName(c).replace(/\s+/g, " ")).join(" + ");
/* Short name, unless two places share it (Termiz city and district). */
let twins; const listName = c => { twins ||= OE.geo().features.reduce((a, f) => { const s = short(nameOf(f.properties.map_group)); a[s] = (a[s] || 0) + 1; return a; }, {});
  const s = short(nameOf(c)); return c.length > 4 && twins[s] > 1 ? nameOf(c) : s; };
const territoryUrl = (code, id) => `territory.html?soato=${code.split("+")[0]}${id ? "&ind=" + id : ""}&lang=${LANG}`;
const atlasUrl = (id, code) => `atlas.html?ind=${id}${code ? "&t=" + encodeURIComponent(code) : ""}&lang=${LANG}`;

/* ---------- map sheet ---------- */
const rings = g => g.type === "Polygon" ? g.coordinates : g.coordinates.flat();
const NS = "http://www.w3.org/2000/svg";
function Sheet(host, o) {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "sheet"); svg.setAttribute("role", "group");
  host.append(svg);
  const F = OE.geo().features, AR = OE.aral();
  const pad = {l: 34, r: 12, t: 12, b: 22};
  let W, Hh, P, inv, z = {k: 1, x: 0, y: 0}, st = {};
  const box = fs => { let b = [999, 999, -999, -999];
    const eat = r => r.forEach(([a, c]) => { b = [Math.min(b[0], a), Math.min(b[1], c), Math.max(b[2], a), Math.max(b[3], c)]; });
    fs.forEach(f => rings(f.geometry).forEach(eat));
    if (!o.region) [...AR.aral.dry, ...AR.aral.water].forEach(eat);
    return b; };
  const cent = new Map();
  for (const f of F) {
    let A = 0, cx = 0, cy = 0; const r = rings(f.geometry).slice().sort((a, b) => b.length - a.length)[0];
    for (let i = 0; i < r.length - 1; i++) { const c = r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1];
      A += c; cx += (r[i][0] + r[i + 1][0]) * c; cy += (r[i][1] + r[i + 1][1]) * c; }
    cent.set(f.properties.map_group, [cx / 3 / A, cy / 3 / A, Math.abs(A)]);
  }
  const rcent = new Map(regions().map(r => { let a = 0, X0 = 0, Y0 = 0;
    for (const [k, c] of cent) if (k.startsWith(r)) { a += c[2]; X0 += c[0] * c[2]; Y0 += c[1] * c[2]; }
    return [r, [X0 / a, Y0 / a, a]]; }));
  function layout() {
    W = host.clientWidth; Hh = host.clientHeight;
    const fs = o.region ? F.filter(f => f.properties.map_group.startsWith(o.region)) : F;
    const b = box(fs), kx = Math.cos((b[1] + b[3]) / 2 * Math.PI / 180);
    const w = W - pad.l - pad.r - 12, h = Hh - pad.t - pad.b - 12;
    const sc = Math.min(w / ((b[2] - b[0]) * kx), h / (b[3] - b[1]));
    const ox = pad.l + 6 + (w - (b[2] - b[0]) * kx * sc) / 2, oy = pad.t + 6 + (h - (b[3] - b[1]) * sc) / 2;
    P = ([a, c]) => [ox + (a - b[0]) * kx * sc, oy + (b[3] - c) * sc];
    inv = ([px, py]) => [b[0] + (px - ox) / kx / sc, b[3] - (py - oy) / sc];
    svg.setAttribute("viewBox", `0 0 ${W} ${Hh}`);
    const d = rs => rs.map(r => "M" + r.map(p => P(p).map(v => v.toFixed(1)).join(" ")).join("L") + "Z").join("");
    const line = rs => rs.map(r => "M" + r.map(p => P(p).map(v => v.toFixed(1)).join(" ")).join("L")).join("");
    const byR = {};
    let paths = "";
    for (const f of F) { const g = f.properties.map_group, q = d(rings(f.geometry));
      byR[g.slice(0, 4)] = (byR[g.slice(0, 4)] || "") + q;
      paths += `<path class="d" data-g="${g}" d="${q}"/>`; }
    svg.innerHTML = `<defs><pattern id="nd" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="#fff"/><path d="M0 0V5" stroke="#aab7ab" stroke-width="1.3"/></pattern>` +
      `<clipPath id="neat"><rect x="${pad.l}" y="${pad.t}" width="${W - pad.l - pad.r}" height="${Hh - pad.t - pad.b}"/></clipPath>` +
      Object.entries(byR).map(([r, q]) => `<clipPath id="r${r}"><path clip-rule="evenodd" d="M-3000-3000H6000V6000H-3000Z${q}"/></clipPath>`).join("") + `</defs>` +
      `<rect class="paper" x="${pad.l}" y="${pad.t}" width="${W - pad.l - pad.r}" height="${Hh - pad.t - pad.b}"/>` +
      `<g clip-path="url(#neat)"><g class="grat"></g><g class="z"><path class="dry" d="${d(AR.aral.dry)}"/>` +
      `<g class="ds">${paths}</g>` +
      Object.entries(byR).map(([r, q]) => `<path class="rb" clip-path="url(#r${r})" d="${q}"/>`).join("") +
      `<path class="lake" d="${d(AR.aral.water)}"/><path class="river" d="${line([...AR.rivers.amu, ...AR.rivers.syr])}"/>` +
      `<path class="sel"/><path class="hov"/></g><g class="lab"></g></g><g class="ticks"></g>` +
      `<rect class="neatline" x="${pad.l}" y="${pad.t}" width="${W - pad.l - pad.r}" height="${Hh - pad.t - pad.b}"/>`;
    svg.querySelectorAll(".d").forEach(p => { p.tabIndex = o.region && !p.dataset.g.startsWith(o.region) ? -1 : 0; p.setAttribute("role", "button"); });
    move(); if (st.vals) paint(st);
  }
  const S = p => [p[0] * z.k + z.x, p[1] * z.k + z.y];
  function move() {
    const lim = (v, a, b2) => Math.max(a, Math.min(b2, v));
    z.x = lim(z.x, W * (1 - z.k), 0); z.y = lim(z.y, Hh * (1 - z.k), 0);
    svg.querySelector(".z").setAttribute("transform", `translate(${z.x} ${z.y}) scale(${z.k})`);
    const a = inv([(pad.l - z.x) / z.k, (Hh - pad.b - z.y) / z.k]), b = inv([(W - pad.r - z.x) / z.k, (pad.t - z.y) / z.k]);
    const span = b[0] - a[0], step = [.1, .2, .5, 1, 2, 4].find(q => span / q < 11) || 4;
    let t = "", g = "";
    const lab = v => (step < 1 ? v.toFixed(1) : Math.round(v)) + "°";
    for (let v = Math.ceil(a[0] / step) * step; v <= b[0]; v += step) { const q = S(P([v, a[1]]))[0];
      g += `<path d="M${q} 0V${Hh}"/>`; if (q > pad.l + 10 && q < W - pad.r - 10) t += `<path d="M${q} ${Hh - pad.b}v5"/><text x="${q}" y="${Hh - 6}" text-anchor="middle">${lab(v)}</text>`; }
    for (let v = Math.ceil(a[1] / step) * step; v <= b[1]; v += step) { const q = S(P([a[0], v]))[1];
      g += `<path d="M0 ${q}H${W}"/>`; if (q > pad.t + 8 && q < Hh - pad.b - 6) t += `<path d="M${pad.l} ${q}h-5"/><text x="${pad.l - 8}" y="${q + 4}" text-anchor="end">${lab(v)}</text>`; }
    svg.querySelector(".grat").innerHTML = g; svg.querySelector(".ticks").innerHTML = t;
    labels();
  }
  function labels() {
    const small = W < 520, near = o.region || z.k >= 2.6, put = [], out = [];
    const add = (txt, c, cls, fs) => { const [px, py] = S(P(c)), w = txt.length * fs * .47 + 4;
      if (px - w / 2 < pad.l || px + w / 2 > W - pad.r || py < pad.t + fs || py > Hh - pad.b - 4) return;
      const r = [px - w / 2, py - fs, px + w / 2, py + 4];
      if (put.some(q => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1])) return;
      put.push(r); out.push(`<text class="${cls}" x="${px}" y="${py}" text-anchor="middle" style="font-size:${fs}px">${esc(txt)}</text>`); };
    if (st.sel) { const c = cent.get(st.sel) || rcent.get(st.sel); if (c && !o.region) add(short(nameOf(st.sel)), c, "ls", 14); }
    if (near) { [...cent].filter(([k]) => !o.region || k.startsWith(o.region)).sort((a, b) => b[1][2] - a[1][2])
      .forEach(([k, c]) => k !== st.sel && add(short(nameOf(k)), c, "ld", small ? 11 : 12)); }
    if (!near || o.region) [...rcent].filter(([r]) => r !== o.region).sort((a, b) => b[1][2] - a[1][2])
      .forEach(([r, c]) => r !== st.sel && add(short(nameOf(r)), c, "lr", small ? 11 : 13));
    svg.querySelector(".lab").innerHTML = out.join("");
  }
  const outline = c => !c ? "" : [...svg.querySelectorAll(".d")].filter(p => c.length === 4 ? p.dataset.g.startsWith(c) : p.dataset.g === c).map(p => p.getAttribute("d")).join("");
  function paint(n) {
    st = n; const byRegion = st.level === "r";
    svg.classList.toggle("lvl-r", byRegion);
    svg.querySelectorAll(".d").forEach(p => { const g = p.dataset.g, k = byRegion ? g.slice(0, 4) : g;
      const out = o.region && !g.startsWith(o.region), v = st.vals.get(k);
      p.setAttribute("fill", out ? "#e3e8e0" : v == null ? "url(#nd)" : st.scale.of(v));
      p.classList.toggle("off", !!out);
      p.setAttribute("aria-label", `${nameOf(k)}: ${v == null ? x("no_data") : st.fmt(v)}`); });
    const sel = svg.querySelector(".sel"); sel.setAttribute("d", outline(st.sel));
    if (st.sel && st.sel.length === 4) sel.setAttribute("clip-path", `url(#r${st.sel})`); else sel.removeAttribute("clip-path");
    labels();
  }
  const key = e => { const p = e.target.closest && e.target.closest(".d"); if (!p || p.classList.contains("off")) return null;
    return st.level === "r" ? p.dataset.g.slice(0, 4) : p.dataset.g; };
  function hover(c) { const h = svg.querySelector(".hov"); h.setAttribute("d", outline(c));
    if (c && c.length === 4) h.setAttribute("clip-path", `url(#r${c})`); else h.removeAttribute("clip-path"); }
  /* drag, wheel and pinch */
  const ptr = new Map(); let moved = false, last = null;
  const zoom = (k, cx = W / 2, cy = Hh / 2) => { k = Math.max(1, Math.min(14, k));
    z.x = cx - (cx - z.x) * k / z.k; z.y = cy - (cy - z.y) * k / z.k; z.k = k; svg.style.touchAction = k > 1 ? "none" : "pan-y"; move(); };
  svg.style.touchAction = "pan-y";
  if (!o.region) {
    svg.addEventListener("wheel", e => { if (!e.ctrlKey && z.k === 1 && e.deltaY > 0) return; e.preventDefault();
      const r = svg.getBoundingClientRect(); zoom(z.k * Math.exp(-e.deltaY * .0015), e.clientX - r.left, e.clientY - r.top); }, {passive: false});
    svg.addEventListener("pointerdown", e => { ptr.set(e.pointerId, [e.clientX, e.clientY]); moved = false; last = null; });
    window.addEventListener("pointermove", e => { if (!ptr.has(e.pointerId)) return; const p = ptr.get(e.pointerId);
      const dx = e.clientX - p[0], dy = e.clientY - p[1]; if (Math.hypot(dx, dy) < 4 && !moved) return; moved = true;
      ptr.set(e.pointerId, [e.clientX, e.clientY]); const a = [...ptr.values()], r = svg.getBoundingClientRect();
      if (a.length === 2) { const D = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]);
        if (last) zoom(z.k * D / last, (a[0][0] + a[1][0]) / 2 - r.left, (a[0][1] + a[1][1]) / 2 - r.top); last = D; }
      else if (z.k > 1) { z.x += dx; z.y += dy; move(); } });
    for (const t of ["pointerup", "pointercancel"]) window.addEventListener(t, e => { ptr.delete(e.pointerId); last = null; });
  }
  svg.addEventListener("click", e => { if (moved) { moved = false; return; } const k = key(e); if (o.onPick) o.onPick(k); });
  svg.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); const k = key(e); if (k && o.onPick) o.onPick(k); } });
  svg.addEventListener("pointerover", e => { const k = key(e); hover(k); if (o.onHover) o.onHover(k, e); });
  svg.addEventListener("pointermove", e => { if (o.onHover) o.onHover(key(e), e); });
  svg.addEventListener("pointerleave", () => { hover(null); if (o.onHover) o.onHover(null); });
  svg.addEventListener("focusin", e => { const k = key(e); hover(k); });
  new ResizeObserver(() => { if (!host.clientWidth || !host.clientHeight) return; if (host.clientWidth !== W || host.clientHeight !== Hh) { if (W) { z.x *= host.clientWidth / W; z.y *= host.clientHeight / Hh; } layout(); } }).observe(host);
  layout();
  return {paint, hover, zoomBy: f => zoom(z.k * f), reset: () => { z = {k: 1, x: 0, y: 0}; svg.style.touchAction = "pan-y"; move(); },
    focus(c) { const q = c.length === 4 ? rcent.get(c) : cent.get(c); if (!q) return; const p = P(q); z.k = c.length === 4 ? 2.4 : 5;
      z.x = W / 2 - p[0] * z.k; z.y = Hh / 2 - p[1] * z.k; svg.style.touchAction = "none"; move(); }};
}
const short = n => n.replace(/ (tumani|şahri|тумани|шаҳри|rayonı|qalası|район|district|city|region|viloyati|вилояти|wálayatı|область)$/i, "")
  .replace(/^(Город|город) /, "").replace(/^(Republic of|Республика) /, "").replace(/ (Respublikasi|Республикаси|Respublikası)$/, "")
  .replace(/^(.+?)( \S+)? \+ .*$/, "$1");

/* ---------- section: every district as one bar, sorted ---------- */
function sectionSvg(vals, scale, w, h, o = {}) {
  const a = [...vals].sort((p, q) => p[1] - q[1]), n = a.length, bw = w / n;
  const lo = Math.min(0, a[0][1]), hi = Math.max(0, a[n - 1][1]), Y = v => h - (v - lo) / (hi - lo || 1) * (h - 1);
  const by = {};
  a.forEach(([c, v], i) => { const on = o.dark && o.dark(c), col = o.dark ? (on ? "#16382a" : "#b7c6b6") : scale.of(v);
    const y0 = Math.min(Y(v), Y(0)), hh = Math.max(1.5, Math.abs(Y(v) - Y(0))), g = bw > 5 ? 1 : bw > 3 ? .5 : 0, m = on && bw < 2 ? .6 : 0;
    by[col] = (by[col] || "") + `M${(i * bw - m).toFixed(2)} ${Math.min(y0, h - 1.5).toFixed(1)}h${(bw - g + 2 * m).toFixed(2)}v${hh.toFixed(1)}h${(-(bw - g + 2 * m)).toFixed(2)}z`; });
  const ks = Object.keys(by).sort((p, q) => (p === "#16382a") - (q === "#16382a"));
  return {order: a, bw, Y, svg: ks.map(k => `<path fill="${k}" d="${by[k]}"/>`).join("") + (lo < 0 ? `<path d="M0 ${Y(0)}H${w}" stroke="#16382a" stroke-width=".7"/>` : "")};
}
/* Section with class breaks, value labels, marker and pointer link. */
function sectionBlock(el, o) {
  const {m, scale, vals, lv} = o;
  if (scale.cat) { el.innerHTML = `<div class="cap">${x("section_c")}</div><div class="cats">${scale.cat.map(c => `<span><i style="background:${scale.of(c)}"></i>${OE.fmtInd(m, c)} <b>${[...vals.values()].filter(v => v === c).length}</b></span>`).join("")}</div>`; return {order: [], mark() {}}; }
  const st = getComputedStyle(el), w = Math.max(200, el.clientWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight)), h = o.h;
  const c = sectionSvg(vals, scale, w, h), order = c.order, bw = c.bw; let lab = "", lines = "", prev = -99;
  const put = (px, t) => lab += `<span style="left:${px / w * 100}%">${t}</span>`;
  put(0, fmt(m, order[0][1]));
  for (const b of scale.breaks) { const i = order.findIndex(a => a[1] >= b); if (i < 1) continue; const px = i * bw;
    if (px > 60 && px < w - 48 && px - prev > 48) { put(px, fmt(m, b)); lines += `<path d="M${px} 8V${h + 8}" stroke="#16382a" stroke-width=".8" stroke-dasharray="2 2"/>`; prev = px; } }
  put(w, fmt(m, order[order.length - 1][1]));
  const si = order.findIndex(a => a[0] === o.sel), miss = (lv === "r" ? 14 : 205) - order.length;
  el.innerHTML = `<div class="cap"><span>${x(lv === "r" ? "section_r" : "section")}</span>${miss ? `<span>${x("no_data")}: ${miss}</span>` : ""}</div><svg viewBox="0 0 ${w} ${h + 8}" height="${h + 8}" role="img" aria-label="${x("section")}"><g transform="translate(0 8)">${c.svg}</g>${lines}${si >= 0 ? `<path d="M${(si + .5) * bw - 5} 0h10l-5 8z" fill="#0b1f16"/><path d="M${(si + .5) * bw} 6V${h + 8}" stroke="#0b1f16" stroke-width="1.4"/>` : ""}<path class="cur" fill="#53675a"/></svg><div class="scale">${lab}</div>`;
  const sv = el.querySelector("svg"), cur = el.querySelector(".cur");
  const mark = k => { const i = order.findIndex(a => a[0] === k); cur.setAttribute("d", i < 0 ? "" : `M${(i + .5) * bw - 4} 0h8l-4 6z`); };
  const hit = e => { const r = sv.getBoundingClientRect(); return order[Math.max(0, Math.min(order.length - 1, Math.floor((e.clientX - r.left) / r.width * order.length)))][0]; };
  sv.onpointermove = e => { const k = hit(e); mark(k); o.onHover(k, e); }; sv.onpointerleave = () => { mark(null); o.onHover(null); }; sv.onclick = e => o.onPick(hit(e));
  return {order, mark};
}
/* Tooltip over a map box, for the map and the section below it. */
function tipper(t, host) { return (c, e, html, low) => { if (!c || !e || (e.pointerType === "touch" && !low)) { t.hidden = true; return; }
  const r = host.getBoundingClientRect(); t.hidden = false; t.innerHTML = `<b>${esc(nameOf(c))}</b>${html}`; const px = e.clientX - r.left, py = e.clientY - r.top;
  if (low) { t.style.left = Math.min(r.width - 210, Math.max(0, px - 60)) + "px"; t.style.top = r.height - 66 + "px"; return; }
  t.style.left = (px > r.width - 250 ? px - t.offsetWidth - 14 : px + 14) + "px"; t.style.top = Math.max(4, py > r.height - 70 ? py - 60 : py + 14) + "px"; }; }
function spark(pts, w, h) {
  const v = pts.map(p => p[1]), lo = Math.min(...v), hi = Math.max(...v), xs = pts.map(p => +p[0]);
  const X1 = i => 3 + (w - 6) * (xs[i] - xs[0]) / (xs[xs.length - 1] - xs[0] || 1), Y = q => 4 + (h - 8) * (1 - (q - lo) / (hi - lo || 1));
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><path d="${pts.map((p, i) => (i ? "L" : "M") + X1(i).toFixed(1) + " " + Y(p[1]).toFixed(1)).join("")}"/><circle cx="${X1(pts.length - 1)}" cy="${Y(v[v.length - 1])}" r="2.6"/></svg>`;
}
/* Footer and header are shared with the 1.x pages (plates, rankings,
   analysis, Aral, UNEP, report, authorship), which call V2chrome. */
const MORE = [["reports.html", "rep"], ["plates.html", "plates"], ["rankings.html", "rankings"], ["analysis.html", "analysis_title"], ["aral.html", "aral_title"], ["unep.html", "unep_companion"]];
function foot() { document.getElementById("foot").innerHTML = `<p>${esc(T("independent_note"))}</p><p>${esc(T("footer_note"))}</p><p class="regs">${[...MORE, ["data.html", "sources", "#sources"], ["authorship.html", "authorship_rights"]].map(([u, k, h]) => `<a href="${u}?lang=${LANG}${h || ""}">${esc(x(k))}</a>`).join("")}</p>`; }
function chrome(active) {
  const nav = [["nav_over", "index.html"], ["nav_atlas", "atlas.html"], ["nav_terr", "territory.html?soato=1703"], ["nav_data", "data.html"], ["nav_about", "about.html"]];
  document.getElementById("chrome").innerHTML = `<a class="brand" href="index.html?lang=${LANG}">${esc(T("site_name"))}</a><nav>` +
    nav.map(([k, u]) => `<a href="${u}${u.includes("?") ? "&" : "?"}lang=${LANG}"${k === active ? ' aria-current="page"' : ""}>${x(k)}</a>`).join("") +
    `</nav><select id="lang" aria-label="Language">` + [["uz", "Özbekça"], ["uz-Cyrl", "Ўзбекча"], ["kaa", "Qaraqalpaqsha"], ["ru", "Русский"], ["en", "English"]]
      .map(([v, n]) => `<option value="${v}"${v === LANG ? " selected" : ""}>${n}</option>`).join("") + `</select>`;
  document.getElementById("lang").onchange = e => window.OI.setLang(e.target.value);
  foot();
}
window.V2chrome = active => { chrome(""); const f = document.getElementById("foot"), bar = document.createElement("nav");
  if (!document.getElementById("more")) { bar.id = "more"; bar.setAttribute("aria-label", x("more_nav")); document.getElementById("chrome").after(bar); }
  document.getElementById("more").innerHTML = MORE.map(([u, k]) => `<a href="${u}?lang=${LANG}"${u === active ? ' aria-current="page"' : ""}>${esc(x(k))}</a>`).join("");
  f.insertAdjacentHTML("beforeend", `<p>${esc(T("unep_attribution_short"))} <a href="https://open-meteo.com/">Open-Meteo</a> (Copernicus/ECMWF, CC BY 4.0)</p><div class="print-footer" id="print-footer"></div>`);
  const fill = () => { document.getElementById("print-footer").textContent = `Ochiq EcoAtlas · ${T("print_date_label")}: ${new Date().toISOString().slice(0, 10)} · ${T("print_version_label")} ${OE.BUILD} · ${location.href} · ${T("print_licence_label")} · ${T("footer_note")}`; };
  fill(); window.addEventListener("beforeprint", fill); };
/* Search in any script and old or new Uzbek spelling: OE.wireSearch. */
const searchBox = (id, label, cls = "") => `<div class="finder ${cls}"><input class="find" id="${id}" type="search" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${id}-hits" placeholder="${label}" aria-label="${label}"><div class="hits" id="${id}-hits" role="listbox" aria-label="${label}"></div></div>`;
const wireSearch = (input, go, keep) => OE.wireSearch(input, document.getElementById(input.id + "-hits"), go, keep);
function saveCsv(name, rows) {
  const t = rows.map(r => r.map(c => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + t], {type: "text/csv;charset=utf-8"}));
  a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
/* Warning for a year range that contains the unconfirmed 2019-2020 rise
   in the PM2.5 product (docs/UPSTREAM_VERIFICATION.md, section 1). */
const caution = (m, pts) => /^pm25_/.test(m.id) && pts.length && +pts[0][0] <= 2020 && +pts[pts.length - 1][0] >= 2020 ? x("pm_caution") : "";
/* Trend sentences. Direction is claimed only for ten or more years
   and p < 0.05; percentages only for units with a true zero. */
const signed = (v, u) => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toLocaleString(OE.locale(), {maximumSignificantDigits: 2}) + (u ? " " + u : "");
function trend(m, pts) {
  if (m.trend_eligible === false || pts.length < 3) return null;
  const t = OE.trendOf(pts); if (!t) return null; const num = (v, o) => v.toLocaleString(OE.locale(), o);
  let c = OE.fmtChange(m, t.endpoint, /°C|%/.test(m.unit) || t.min <= 0 ? null : t.first[1]); if (c.includes("<")) c = signed(t.endpoint, unitOf(m));
  return {t, change: c.replace(/-(?=\d)/g, "−"), slope: t.slope ? signed(t.slope, unitOf(m)) : "",
    verdict: t.mk ? x("tr_test", {t: x(t.mk.p < .05 && t.slope ? t.slope > 0 ? "tr_up" : "tr_down" : "tr_none"), p: t.mk.p < .001 ? "< " + num(.001) : "= " + num(t.mk.p, {minimumFractionDigits: 3, maximumFractionDigits: 3})}) : x("tr_short")};
}
const trendLines = (m, pts) => { const r = trend(m, pts); return !r ? [] : [x("tr_change", {a: r.t.first[0], b: r.t.last[0], v: r.change}), ...(r.slope ? [x("tr_slope", {v: r.slope})] : []), r.verdict, ...(caution(m, pts) ? [caution(m, pts)] : [])].map(a => a.replace(/\.$/, "") + "."); };
/* Largest gaps from the national district median: one indicator per
   family, numeric, rankable, no geography context. Descriptive only.
   get(m) gives the value of the territory, year(m) an optional year. */
function gaps(shown, D, get, year = () => null) { return THEMES.filter(t => t.id !== "context").flatMap(t => t.fam.map(f => {
  const m = f.ids.map(OE.meta).find(a => shown.includes(a) && !OE.isCategorical(a) && a.rankable !== false && !isNational(a) && !isRegional(a) && !OE.experimental(a) && !/_share_ge|dominant_class_share/.test(a.id));
  if (!m) return null; const r = get(m); if (!r || r.v == null) return null;
  const vs = [...valuesFor(m, D[m.id], "d", year(m))].map(a => a[1]), lo = vs.filter(v => v < r.v).length / vs.length * 100, hi = vs.filter(v => v > r.v).length / vs.length * 100;
  return {m, r, up: lo >= hi, p: Math.round(Math.max(lo, hi))}; }).filter(Boolean)).sort((a, b) => b.p - a.p).slice(0, 3); }
/* A map sheet drawn once at a fixed size with its styles written into
   the elements, for images. */
function sheetSvg(state, W, H, o = {}) {
  const box = document.createElement("div"); box.className = "host"; box.style.cssText = `position:absolute;left:-9999px;top:0;width:${W}px;height:${H}px`;
  document.getElementById("app").append(box); Sheet(box, o).paint(state);
  const svg = box.querySelector("svg");
  svg.querySelectorAll("path,rect,text").forEach(e => { if (e.closest("defs")) return; const c = getComputedStyle(e);
    for (const k of ["fill", "stroke", "stroke-width", "stroke-dasharray", "opacity", "paint-order", "stroke-linejoin", ...(e.tagName === "text" ? ["font-size", "font-weight", "font-style"] : [])]) e.style.setProperty(k, c.getPropertyValue(k));
    if (e.getAttribute("vector-effect") || c.vectorEffect !== "none") e.style.vectorEffect = c.vectorEffect;
    for (const a of ["class", "tabindex", "role", "aria-label", "data-g"]) e.removeAttribute(a); });
  const body = svg.innerHTML; box.remove(); return body;
}
async function svgPng(text, w, h, k = 2) { const img = new Image(); img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(text); await img.decode();
  const c = document.createElement("canvas"); c.width = w * k; c.height = h * k; c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); return new Promise(r => c.toBlob(r, "image/png")); }
const saveBlob = (name, blob) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
const groupOf = c => c.length === 4 ? (regions().includes(c) ? c : null) : OE.geo().features.map(f => f.properties.map_group).find(g => g.split("+").includes(c)) || null;
const COL = ["#16382a", "#c4571b", "#2b6ea3", "#8a3f97", "#9a7a16", "#5d6b73"];
window.V2 = {x, caution, trend, trendLines, gaps, sheetSvg, svgPng, saveBlob, groupOf, COL, searchBox, add: o => Object.assign(X, o), sectionBlock, tipper, THEMES, themeOf, famOf, famName, isNational, isRegional, isChange, isSum, kind, yearsOf, at, regions, regionValue,
  valuesFor, scaleFor, unitOf, fmt, nameOf, short, listName, periodKind, territoryUrl, atlasUrl, Sheet, sectionSvg, spark, chrome, wireSearch, saveCsv, median,
  async start() { await OE.loadCore();
    const ids = THEMES.flatMap(t => t.fam.flatMap(f => f.ids)), reg = OE.registry().indicators.map(i => i.id);
    const miss = reg.filter(i => !ids.includes(i)), extra = ids.filter(i => !reg.includes(i));
    if (miss.length || extra.length || new Set(ids).size !== ids.length) console.error("theme map", miss, extra); }};
})();
