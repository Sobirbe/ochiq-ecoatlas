/* Ochiq EcoAtlas analytical ecological report (v0.8.0).
   Chosen district (or region) report, client-side, five languages:
   core argument bullets first, then water / land / air / hazards /
   biodiversity / climate+groundwater / solar-wind potential
   (labelled exposure/potential), priorities, methods, evidence.
   Ecological only: context is population, area and temperature
   only; no socio-economic indicators or sections (those live on
   Ochiq Tuman, crosslinked only). Latest annual ACAG PM2.5 and the
   current CAMS/Open-Meteo snapshot are shown separately, dated,
   never spliced. Deep link: ?soato=<code>&report=analytical.
   Uzbek Latin strings use the latest orthography (Ö/Ğ/Ş/Ç, tutuq ʼ);
   Karakalpak district names fall back to Uzbek Latin, never invented.
   String rows are [uz-Latn, uz-Cyrl, kaa, ru, en]. */
(() => {
"use strict";
const OE = window.OE;
const {T, LANG, esc, fmt, fmtVal, fmtInd} = OE;
const LI = {uz: 0, "uz-Cyrl": 1, kaa: 2, ru: 3, en: 4}[LANG];
const S = {
title: ["Ekologik tahliliy hisobot", "Экологик таҳлилий ҳисобот",
  "Ekologiyalıq analitikalıq esabat", "Аналитический экологический отчёт",
  "Analytical ecological report"],
subtitle: ["Faqat ekologik körsatkiçlar. Kontekst: aholi, maydon, harorat.",
  "Фақат экологик кўрсаткичлар. Контекст: аҳоли, майдон, ҳарорат.",
  "Tek ekologiyalıq kórsetkishler. Kontekst: xalıq, maydan, temperatura.",
  "Только экологические показатели. Контекст: население, площадь, температура.",
  "Ecological indicators only. Context: population, area, temperature."],
generated: ["Hisobot sanasi", "Ҳисобот санаси", "Esabat sánesi",
  "Дата отчёта", "Report date"],
print: ["Çop etiş / PDF", "Чоп этиш / PDF", "Baspa / PDF",
  "Печать / PDF", "Print / PDF"],
csv: ["Dalillar (CSV)", "Далиллар (CSV)", "Dáliller (CSV)",
  "Доказательства (CSV)", "Evidence (CSV)"],
profile_link: ["Profilga qaytiş", "Профилга қайтиш", "Profilge qaytıw",
  "Назад к профилю", "Back to profile"],
core: ["Asosiy xulosalar", "Асосий хулосалар", "Tiykarǵı juwmaqlar",
  "Главные выводы", "Core argument"],
core_note: ["Har bir xulosa dalil raqami va bölim havolasi bilan. Sababiy xulosa çiqarilmaydi.",
  "Ҳар бир хулоса далил рақами ва бўлим ҳаволаси билан. Сабабий хулоса чиқарилмайди.",
  "Hár bir juwmaq dálil sanı hám bólim siltemesi menen. Sebep juwmaǵı shıǵarılmaydı.",
  "Каждый вывод — с числом-доказательством и ссылкой на раздел. Причинные выводы не делаются.",
  "Each claim carries its evidence number and a section link. No causal claims are made."],
water: ["Suv", "Сув", "Suw", "Вода", "Water"],
land: ["Yer", "Ер", "Jer", "Земля", "Land"],
air: ["Havo", "Ҳаво", "Hawa", "Воздух", "Air"],
hazards: ["Xavflar", "Хавфлар", "Qáwipler", "Опасности", "Hazards"],
biodiversity: ["Bioxilma-xillik", "Биохилма-хиллик", "Biohár túrlilik",
  "Биоразнообразие", "Biodiversity"],
climate: ["Iqlim va yer osti suvlari", "Иқлим ва ер ости сувлари",
  "Klimat hám jer astı suwları", "Климат и подземные воды",
  "Climate and groundwater"],
potential: ["Quyoş va şamol salohiyati (belgilangan)", "Қуёш ва шамол салоҳияти (белгиланган)",
  "Quyash hám samal potencialı (belgilengen)",
  "Солнечный и ветровой потенциал (обозначено)",
  "Solar and wind potential (labelled)"],
priorities: ["Ustuvorliklar va kuzatuv röyxati", "Устуворликлар ва кузатув рўйхати",
  "Prioritetler hám baqlaw dizimi", "Приоритеты и список наблюдения",
  "Priorities and watchlist"],
methods: ["Usul va çeklovlar", "Усул ва чекловлар", "Usıl hám sheklewler",
  "Метод и ограничения", "Methods and caveats"],
evidence: ["Dalillar jadvali", "Далиллар жадвали", "Dáliller kestesi",
  "Таблица доказательств", "Evidence table"],
level_high: ["yuqori", "юқори", "joqarı", "высокий", "high"],
level_mid: ["örta", "ўрта", "orta", "средний", "moderate"],
level_low: ["past", "паст", "tómen", "низкий", "low"],
pctile: ["{p}-persentil", "{p}-персентил", "{p}-percentil",
  "{p}-й перцентиль", "{p}th percentile"],
median_word: ["tumanlar medianasi", "туманлар медианаси",
  "rayonlar medianası", "медиана районов", "district median"],
region_median_note: ["hudud tumanlari medianasi (n={n})",
  "ҳудуд туманлари медианаси (n={n})", "aymaq rayonları medianası (n={n})",
  "медиана районов региона (n={n})", "median of the region's districts (n={n})"],
range_word: ["tumanlar diapazoni", "туманлар диапазони",
  "rayonlar diapazonı", "диапазон районов", "district range"],
context_pop: ["Aholi (kontekst)", "Аҳоли (контекст)", "Xalıq (kontekst)",
  "Население (контекст)", "Population (context)"],
context_area: ["Maydon (kontekst)", "Майдон (контекст)", "Maydan (kontekst)",
  "Площадь (контекст)", "Area (context)"],
context_temp_now: ["Harorat hozir (kontekst)", "Ҳарорат ҳозир (контекст)",
  "Temperatura házir (kontekst)", "Температура сейчас (контекст)",
  "Temperature now (context)"],
context_temp_norm: ["Harorat normalari (kontekst)", "Ҳарорат нормалари (контекст)",
  "Temperatura normaları (kontekst)", "Нормы температуры (контекст)",
  "Temperature normals (context)"],
jan_jul: ["yanvar / iyul, 1981–2010", "январ / июл, 1981–2010",
  "yanvar / iyul, 1981–2010", "январь / июль, 1981–2010",
  "January / July, 1981–2010"],
sum_districts: ["tumanlar yiğindisi", "туманлар йиғиндиси",
  "rayonlar jıyındısı", "сумма районов", "sum of districts"],
b_water_claim: ["Suv bosimi: {level}", "Сув босими: {level}",
  "Suw basımı: {level}", "Давление на воду: {level}", "Water pressure: {level}"],
b_water_ev: ["Bazaviy suv stressi {stress} ball (0–5, modellaştirilgan havza, {pct}); iqlimiy suv defitsiti {deficit} mm/yil; doimiy sirt suvi maydonning {perm}%.",
  "Базавий сув стресси {stress} балл (0–5, моделлаштирилган ҳавза, {pct}); иқлимий сув дефицити {deficit} мм/йил; доимий сирт суви майдоннинг {perm}%.",
  "Bazalıq suw stressi {stress} ball (0–5, modellestirilgen basseyn, {pct}); klimatlıq suw deficiti {deficit} mm/jıl; turaqlı bet suwı maydannıń {perm}%.",
  "Базовый водный стресс {stress} балла (0–5, модельный бассейн, {pct}); климатический водный дефицит {deficit} мм/год; постоянные поверхностные воды — {perm}% площади.",
  "Baseline water stress {stress} (0–5, modelled basin, {pct}); climatic water deficit {deficit} mm/year; permanent surface water covers {perm}% of the area."],
b_land_claim: ["Yer degradatsiyasi: {level}", "Ер деградацияси: {level}",
  "Jer degradaciyası: {level}", "Деградация земель: {level}",
  "Land degradation: {level}"],
b_land_ev: ["Degradatsiyalangan yer {deg}% ({pct}; tumanlar medianasi {med}%); şörlaniş (ECe>4) {sal}%.",
  "Деградацияланган ер {deg}% ({pct}; туманлар медианаси {med}%); шўрланиш (ECe>4) {sal}%.",
  "Degradaciyalanǵan jer {deg}% ({pct}; rayonlar medianası {med}%); duzlanıw (ECe>4) {sal}%.",
  "Деградированные земли — {deg}% ({pct}; медиана районов {med}%); засоление (ECe>4) — {sal}%.",
  "Degraded land {deg}% ({pct}; district median {med}%); salinity (ECe>4) {sal}%."],
b_air_claim: ["Havo ifloslanişi (PM2.5): {level}", "Ҳаво ифлосланиши (PM2.5): {level}",
  "Hawa pataslanıwı (PM2.5): {level}", "Загрязнение воздуха (PM2.5): {level}",
  "Air pollution (PM2.5): {level}"],
b_air_ev: ["Yillik örtaça PM2.5 {pm} µg/m³ ({year}, ACAG; tumanlar medianasi {med}); hozirgi CAMS surat alohida körsatiladi, birlaştirilmaydi.",
  "Йиллик ўртача PM2.5 {pm} мкг/м³ ({year}, ACAG; туманлар медианаси {med}); ҳозирги CAMS сурат алоҳида кўрсатилади, бирлаштирилмайди.",
  "Jıllıq ortasha PM2.5 {pm} µg/m³ ({year}, ACAG; rayonlar medianası {med}); házirgi CAMS súwret bólek kórsetiledi, birlestirilmeydi.",
  "Среднегодовой PM2.5 — {pm} мкг/м³ ({year}, ACAG; медиана районов {med}); текущий снимок CAMS показан отдельно и не сшивается с рядом.",
  "Annual mean PM2.5 {pm} µg/m³ ({year}, ACAG; district median {med}); the current CAMS snapshot is shown separately, never spliced."],
b_haz_claim: ["Eng kuçli xavf: {name}", "Энг кучли хавф: {name}",
  "Eń kúshli qáwip: {name}", "Самая сильная опасность: {name}",
  "Strongest hazard: {name}"],
b_haz_ev: ["Indeks {idx} (0–100, bazaviy; tartib taxminiy). Issiq tölqinlar SSP2-4.5 da {heat} (2041–2060).",
  "Индекс {idx} (0–100, базавий; тартиб тахминий). Иссиқ тўлқинлар SSP2-4.5 да {heat} (2041–2060).",
  "Indeks {idx} (0–100, bazalıq; tártip shamalıq). Issı tolqınlar SSP2-4.5 te {heat} (2041–2060).",
  "Индекс {idx} (0–100, базовый; порядок ориентировочный). Волны жары при SSP2-4.5 — {heat} (2041–2060).",
  "Index {idx} (0–100, baseline; order indicative). Heat waves under SSP2-4.5: {heat} (2041–2060)."],
b_bio_claim: ["Bioxilma-xillik butunligi: {level}", "Биохилма-хиллик бутунлиги: {level}",
  "Biohár túrlilik pútkilligi: {level}", "Целостность биоразнообразия: {level}",
  "Biodiversity intactness: {level}"],
b_bio_ev: ["MSA {msa} (0–1, 2015, modellaştirilgan; {pct}). Ustun ekohudud: {eco}.",
  "MSA {msa} (0–1, 2015, моделлаштирилган; {pct}). Устун экоҳудуд: {eco}.",
  "MSA {msa} (0–1, 2015, modellestirilgen; {pct}). Ústın ekoaymaq: {eco}.",
  "MSA {msa} (0–1, 2015, модельная оценка; {pct}). Доминирующий экорегион: {eco}.",
  "MSA {msa} (0–1, 2015, modelled; {pct}). Dominant ecoregion: {eco}."],
b_pot_claim: ["Quyoş/şamol salohiyati: {level} (potensial, holat emas)",
  "Қуёш/шамол салоҳияти: {level} (потенциал, ҳолат эмас)",
  "Quyash/samal potencialı: {level} (potencial, jaǵday emes)",
  "Солнечный/ветровой потенциал: {level} (потенциал, не состояние)",
  "Solar/wind potential: {level} (potential, not state)"],
b_pot_ev: ["Quyoş PV {pv} kVt·soat/kVt-çöqqi/yil (nuqta); şamol quvvat koeffitsienti {cf}% (100 m). Bu resurs bahosi, ekologik holat körsatkiçi emas.",
  "Қуёш PV {pv} кВт·соат/кВт-чоққи/йил (нуқта); шамол қувват коэффициенти {cf}% (100 м). Бу ресурс баҳоси, экологик ҳолат кўрсаткичи эмас.",
  "Quyash PV {pv} kVt·saat/kVt-shıń/jıl (noqat); samal quwat koefficienti {cf}% (100 m). Bul resurs bahası, ekologiyalıq jaǵday kórsetkishi emes.",
  "Солнечная PV — {pv} кВт·ч/кВт-пик/год (точка); коэффициент мощности ветра {cf}% (100 м). Это оценка ресурса, не показатель экологического состояния.",
  "Solar PV {pv} kWh/kWp/year (point); wind capacity factor {cf}% (100 m). A resource estimate, not an ecological-state indicator."],
water_intro: ["Yoğin normasi {precip} mm/yil, buğlaniş (ET₀) {et0} mm/yil (ERA5 nuqta, 1991–2020): iqlimiy defitsit {deficit} mm/yil. Suv stressi modellaştirilgan havza qiymati — tumanda ölçanmagan.",
  "Ёғин нормаси {precip} мм/йил, буғланиш (ET₀) {et0} мм/йил (ERA5 нуқта, 1991–2020): иқлимий дефицит {deficit} мм/йил. Сув стресси моделлаштирилган ҳавза қиймати — туманда ўлчанмаган.",
  "Jawın norması {precip} mm/jıl, puwlanıw (ET₀) {et0} mm/jıl (ERA5 noqat, 1991–2020): klimatlıq deficit {deficit} mm/jıl. Suw stressi modellestirilgen basseyn mánisi — rayonda ólshenbegen.",
  "Норма осадков {precip} мм/год, испаряемость (ET₀) {et0} мм/год (точка ERA5, 1991–2020): климатический дефицит {deficit} мм/год. Водный стресс — модельный бассейн, в районе не измерялся.",
  "Precipitation normal {precip} mm/year against reference evapotranspiration (ET₀) {et0} mm/year (ERA5 point, 1991–2020): climatic deficit {deficit} mm/year. Water stress is a modelled basin value, not measured in the district."],
land_intro: ["Yer qoplami va tuproq holati birga öqiladi: degradatsiya {deg}%, şörlaniş {sal}%, organik uglerod {soc} t/ga. Ekin va qurilgan maydon uluşlari belgilangan bosim konteksti, ekologik holat emas.",
  "Ер қоплами ва тупроқ ҳолати бирга ўқилади: деградация {deg}%, шўрланиш {sal}%, органик углерод {soc} т/га. Экин ва қурилган майдон улушлари белгиланган босим контексти, экологик ҳолат эмас.",
  "Jer qaplamı hám topıraq jaǵdayı birge oqıladı: degradaciya {deg}%, duzlanıw {sal}%, organikalıq uglerod {soc} t/ga. Egin hám qurılǵan maydan úlesleri belgilengen basım konteksti, ekologiyalıq jaǵday emes.",
  "Покров и почва читаются вместе: деградация {deg}%, засоление {sal}%, органический углерод {soc} т/га. Доли пашни и застройки — обозначенный контекст давления, не экологическое состояние.",
  "Cover and soil read together: degradation {deg}%, salinity {sal}%, soil organic carbon {soc} t/ha. Cropland and built shares are labelled pressure context, not ecological state."],
air_intro: ["Yillik PM2.5 (ACAG, aholi böyiça vaznlangan) va hozirgi CAMS surati turli ölçovlar: birinçisi yillik taʼsir, ikkinçisi soatlik modellaştirilgan nuqta. Ular bir qatorga birlaştirilmaydi.",
  "Йиллик PM2.5 (ACAG, аҳоли бўйича вазнланган) ва ҳозирги CAMS сурати турли ўлчовлар: биринчиси йиллик таъсир, иккинчиси соатлик моделлаштирилган нуқта. Улар бир қаторга бирлаштирилмайди.",
  "Jıllıq PM2.5 (ACAG, xalıq boyınsha salmaqlanǵan) hám házirgi CAMS súwreti túrli ólshewler: birinshisi jıllıq tásir, ekinshisi saatlıq modellestirilgen noqat. Olar bir qatarǵa birlestirilmeydi.",
  "Годовой PM2.5 (ACAG, взвешенный по населению) и текущий снимок CAMS — разные измерения: первое — годовая экспозиция, второе — часовая модельная точка. В один ряд они не сшиваются.",
  "Annual PM2.5 (ACAG, population-weighted) and the current CAMS snapshot measure different things: yearly exposure versus an hourly modelled point. They are never spliced into one series."],
pm_annual: ["Yillik PM2.5 (ACAG)", "Йиллик PM2.5 (ACAG)", "Jıllıq PM2.5 (ACAG)",
  "Годовой PM2.5 (ACAG)", "Annual PM2.5 (ACAG)"],
pm_now: ["Hozirgi CAMS surati (alohida)", "Ҳозирги CAMS сурати (алоҳида)",
  "Házirgi CAMS súwreti (bólek)", "Текущий снимок CAMS (отдельно)",
  "Current CAMS snapshot (separate)"],
pm_now_note: ["Soatlik modellaştirilgan nuqta qiymati (Open-Meteo / CAMS), {when} holatiga. Yillik ACAG qatori bilan taqqoslanmaydi va unga qöşilmaydi.",
  "Соатлик моделлаштирилган нуқта қиймати (Open-Meteo / CAMS), {when} ҳолатига. Йиллик ACAG қатори билан таққосланмайди ва унга қўшилмайди.",
  "Saatlıq modellestirilgen noqat mánisi (Open-Meteo / CAMS), {when} jaǵdayına. Jıllıq ACAG qatarı menen salıstırılmaydı hám oǵan qosılmaydı.",
  "Часовая модельная точка (Open-Meteo / CAMS) на {when}. С годовым рядом ACAG не сравнивается и к нему не присоединяется.",
  "Hourly modelled point value (Open-Meteo / CAMS) as of {when}. Not comparable with, and never appended to, the annual ACAG series."],
pm_now_fail: ["Hozirgi surat hozir yuklanmadi; yillik ACAG qiymati yuqorida qoladi.",
  "Ҳозирги сурат ҳозир юкланмади; йиллик ACAG қиймати юқорида қолади.",
  "Házirgi súwret házir júklenbedi; jıllıq ACAG mánisi joqarıda qaladı.",
  "Текущий снимок сейчас не загрузился; годовое значение ACAG выше остаётся.",
  "The current snapshot did not load just now; the annual ACAG value above stands."],
dust_now: ["çang (CAMS, hozir)", "чанг (CAMS, ҳозир)", "shań (CAMS, házir)",
  "пыль (CAMS, сейчас)", "dust (CAMS, now)"],
hazards_intro: ["Beş xavf indeksi (0–100) persentil kompozitlar: tartib taxminiy, dağal setkalar qöşnilarda umumiy. SSP1-2.6 körsatilmaydi — oçiq ansambl yöq. Moslaşuv reytingi Oçiq Tumanda.",
  "Беш хавф индекси (0–100) персентил композитлар: тартиб тахминий, дағал сеткалар қўшниларда умумий. SSP1-2.6 кўрсатилмайди — очиқ ансамбль йўқ. Мослашув рейтинги Очиқ Туманда.",
  "Bes qáwip indeksi (0–100) percentil kompozitlar: tártip shamalıq, qopal setkalar qońsılarda ulıwma. SSP1-2.6 kórsetilmeydi — ashıq ansambl joq. Iyiklesiw reytingi Ashıq Rayonda.",
  "Пять индексов опасности (0–100) — перцентильные композиты: порядок ориентировочный, грубые сетки общие у соседей. SSP1-2.6 не показан — открытого ансамбля нет. Рейтинг адаптации — на Ochiq Tuman.",
  "The five hazard indices (0–100) are percentile composites: order is indicative and coarse grids are shared by neighbours. SSP1-2.6 is not shown — no open ensemble is held. The adaptation rating lives on Ochiq Tuman."],
bio_intro: ["MSA modellaştirilgan butunlik (2015), ölçangan turlar röyxati emas. Qöriqlanadigan hudud va örmon maydoni hududiy kontekst — tuman qiymati sifatida öqilmaydi; yozilmagan qiymat nol emas.",
  "MSA моделлаштирилган бутунлик (2015), ўлчанган турлар рўйхати эмас. Қўриқланадиган ҳудуд ва ўрмон майдони ҳудудий контекст — туман қиймати сифатида ўқилмайди; ёзилмаган қиймат нол эмас.",
  "MSA modellestirilgen pútkillik (2015), ólshengen túrler dizimi emes. Qorǵalatuǵın aymaq hám orman maydanı aymaqlıq kontekst — rayon mánisi sıpatında oqılmaydı; jazılmaǵan mánis nol emes.",
  "MSA — модельная целостность (2015), не измеренный список видов. Охраняемые территории и площадь леса — региональный контекст, не значение района; незаписанное значение — не ноль.",
  "MSA is modelled intactness (2015), not a measured species inventory. Protected-area and forest figures are regional context, never read as district values; an unrecorded value is not zero."],
climate_intro: ["Bazalar aralaşmaydi: CHELSA normalari 1981–2010, ERA5 normalari 1991–2020, prognozlar 2041–2060 (1995–2014 ga nisbatan). Yer osti suvi faqat milliy kontekst — tuman qiymati yöq.",
  "Базалар аралашмайди: CHELSA нормалари 1981–2010, ERA5 нормалари 1991–2020, прогнозлар 2041–2060 (1995–2014 га нисбатан). Ер ости суви фақат миллий контекст — туман қиймати йўқ.",
  "Bazalar aralaspaydı: CHELSA normaları 1981–2010, ERA5 normaları 1991–2020, boljawlar 2041–2060 (1995–2014 ke salıstırǵanda). Jer astı suwı tek milliy kontekst — rayon mánisi joq.",
  "Базы не смешиваются: нормы CHELSA — 1981–2010, ERA5 — 1991–2020, прогнозы — 2041–2060 к 1995–2014. Подземные воды — только национальный контекст, значения по району нет.",
  "Baselines are not mixed: CHELSA normals are 1981–2010, ERA5 normals 1991–2020, projections 2041–2060 against 1995–2014. Groundwater is national context only — no district value exists."],
gw_trend: ["Yer osti suvi zaxirasi trendi (milliy)", "Ер ости суви захираси тренди (миллий)",
  "Jer astı suwı qorı trendi (milliy)", "Тренд запасов подземных вод (национальный)",
  "Groundwater storage trend (national)"],
gw_note: ["G3P, Özbekiston hududi örtaçasi, 2003–2022: {trend} ± {se} mm/yil. Aniqlik ~250 km — havza/mamlakat konteksti.",
  "G3P, Ўзбекистон ҳудуди ўртачаси, 2003–2022: {trend} ± {se} мм/йил. Аниқлик ~250 км — ҳавза/мамлакат контексти.",
  "G3P, Ózbekstan aymaǵı ortashası, 2003–2022: {trend} ± {se} mm/jıl. Anıqlıq ~250 km — basseyn/mámleket konteksti.",
  "G3P, среднее по территории Узбекистана, 2003–2022: {trend} ± {se} мм/год. Разрешение ~250 км — контекст бассейна/страны.",
  "G3P, Uzbekistan-territory mean, 2003–2022: {trend} ± {se} mm/year. Resolution ~250 km — basin/national context."],
potential_intro: ["Bu bölim resurs salohiyati haqida: qiymatlar ekologik holat körsatkiçi emas va yaxşi/yomon deb baholanmaydi. Quyoş nuqta qiymati (çiqarib taşlaş zonalarisiz), şamol tuman örtaçasi — eng yaxşi maydonlar yaşiringan.",
  "Бу бўлим ресурс салоҳияти ҳақида: қийматлар экологик ҳолат кўрсаткичи эмас ва яхши/ёмон деб баҳоланмайди. Қуёш нуқта қиймати (чиқариб ташлаш зоналарисиз), шамол туман ўртачаси — энг яхши майдонлар яширинган.",
  "Bul bólim resurs potencialı haqqında: mánisler ekologiyalıq jaǵday kórsetkishi emes hám jaqsı/jaman dep bahalanbaydı. Quyash noqat mánisi (shıǵarıp taslaw zonalarısız), samal rayon ortashası — eń jaqsı maydanlar jasırınǵan.",
  "Этот раздел — о ресурсном потенциале: значения не являются показателями экологического состояния и не оцениваются как хорошие/плохие. Солнце — точечное значение (без зон исключения), ветер — среднее по району, лучшие площадки скрыты.",
  "This section is resource potential: the values are not ecological-state indicators and are not scored good or bad. Solar is a point value (no exclusion zones); wind is a district mean, which hides the best sites."],
exposure_label: ["taʼsir / salohiyat (belgilangan)", "таъсир / салоҳият (белгиланган)",
  "tásir / potencial (belgilengen)", "подверженность / потенциал (обозначено)",
  "exposure / potential (labelled)"],
pressure_label: ["bosim konteksti (belgilangan)", "босим контексти (белгиланган)",
  "basım konteksti (belgilengen)", "контекст давления (обозначено)",
  "pressure context (labelled)"],
watch_intro: ["Kuzatuv röyxati eng yuqori persentilli ekologik körsatkiçlardan tuziladi; bu sababiy xulosa emas, keyingi tekşiruv tartibi.",
  "Кузатув рўйхати энг юқори персентилли экологик кўрсаткичлардан тузилади; бу сабабий хулоса эмас, кейинги текширув тартиби.",
  "Baqlaw dizimi eń joqarı percentilli ekologiyalıq kórsetkishlerden dúziledi; bul sebep juwmaǵı emes, keyingi tekseriw tártibi.",
  "Список наблюдения строится по экологическим показателям с самыми высокими перцентилями; это не причинный вывод, а порядок дальнейшей проверки.",
  "The watchlist is built from the highest-percentile ecological indicators; it is an order for further checking, not a causal finding."],
gaps_title: ["Maʼlumot böşliqlari", "Маълумот бўшлиқлари", "Maǵlıwmat boslıqları",
  "Пробелы в данных", "Data gaps"],
gap1: ["Tuman darajasidagi yer osti suvi sathi va şörlanişi yöq.",
  "Туман даражасидаги ер ости суви сатҳи ва шўрланиши йўқ.",
  "Rayon dárejesindegi jer astı suwı sathı hám duzlanıwı joq.",
  "Уровня и засолённости подземных вод по районам нет.",
  "No district groundwater level or salinity."],
gap2: ["Stansiya havo sifati ölçovlari yöq — CAMS modellaştirilgan nuqtalar işlatiladi.",
  "Станция ҳаво сифати ўлчовлари йўқ — CAMS моделлаштирилган нуқталар ишлатилади.",
  "Stanciya hawa sapası ólshewleri joq — CAMS modellestirilgen noqatlar isletiledi.",
  "Станционных измерений качества воздуха нет — используются модельные точки CAMS.",
  "No station air-quality readings — CAMS modelled points are used."],
gap3: ["Qöriqlanadigan hududlar faqat hududiy; tuman qiymati yozilmagan — nol deb öqilmaydi.",
  "Қўриқланадиган ҳудудлар фақат ҳудудий; туман қиймати ёзилмаган — нол деб ўқилмайди.",
  "Qorǵalatuǵın aymaqlar tek aymaqlıq; rayon mánisi jazılmaǵan — nol dep oqılmaydı.",
  "Охраняемые территории — только регионально; значение района не записано и не читается как ноль.",
  "Protected areas are regional only; a district value is unrecorded, never read as zero."],
gap4: ["SSP1-2.6 uçun oçiq ansambl yöq; boşqa ssenariylardan interpolyatsiya qilinmaydi.",
  "SSP1-2.6 учун очиқ ансамбль йўқ; бошқа сценарийлардан интерполяция қилинмайди.",
  "SSP1-2.6 ushın ashıq ansambl joq; basqa scenariylerden interpolyaciya qılınbaydı.",
  "Открытого ансамбля для SSP1-2.6 нет; из других сценариев он не интерполируется.",
  "No open SSP1-2.6 ensemble; it is not interpolated from other scenarios."],
m_scope: ["Qamrov: faqat ekologik körsatkiçlar; kontekst faqat aholi, maydon va harorat. Ijtimoiy-iqtisodiy körsatkiçlar bu hisobotda yöq — ular Oçiq Tumanda.",
  "Қамров: фақат экологик кўрсаткичлар; контекст фақат аҳоли, майдон ва ҳарорат. Ижтимоий-иқтисодий кўрсаткичлар бу ҳисоботда йўқ — улар Очиқ Туманда.",
  "Qamtıw: tek ekologiyalıq kórsetkishler; kontekst tek xalıq, maydan hám temperatura. Sociallıq-ekonomikalıq kórsetkishler bul esabatta joq — olar Ashıq Rayonda.",
  "Охват: только экологические показатели; контекст — только население, площадь и температура. Социально-экономических показателей в этом отчёте нет — они на Ochiq Tuman.",
  "Scope: ecological indicators only; context is population, area and temperature only. No socio-economic indicators appear in this report — they live on Ochiq Tuman."],
m_modelled: ["Modellaştirilgan qiymatlar har joyda belgilanadi: havza taqsimoti, setka yiğindisi, vakillik nuqtasi va hududiy/milliy kontekst bir-biridan farq qiladi.",
  "Моделлаштирилган қийматлар ҳар жойда белгиланади: ҳавза тақсимоти, сетка йиғиндиси, вакиллик нуқтаси ва ҳудудий/миллий контекст бир-биридан фарқ қилади.",
  "Modellestirilgen mánisler hár jerde belgilendi: basseyn bólistiriwi, setka jıyındısı, wákillik noqatı hám aymaqlıq/milliy kontekst bir-birinen parıq qıladı.",
  "Модельные значения обозначены везде: распределение по бассейну, агрегация сетки, репрезентативная точка и региональный/национальный контекст различаются.",
  "Modelled values are labelled wherever they travel: basin allocation, grid aggregation, representative point and regional/national context are different geographies."],
m_pct: ["Persentil va mediana 205 tuman guruhi böyiça (Namangan şahri + tumani birlaştirilgan, ajratilmaydi). Hudud hisobotida tuman körsatkiçlari hudud tumanlari medianasi sifatida beriladi.",
  "Персентил ва медиана 205 туман гуруҳи бўйича (Наманган шаҳри + тумани бирлаштирилган, ажратилмайди). Ҳудуд ҳисоботида туман кўрсаткичлари ҳудуд туманлари медианаси сифатида берилади.",
  "Percentil hám mediana 205 rayon toparı boyınsha (Namangan qalası + rayonı birlestirilgen, ajıratılmaydı). Aymaq esabatında rayon kórsetkishleri aymaq rayonları medianası sıpatında beriledi.",
  "Перцентили и медианы — по 205 группам районов (город Наманган + район объединены и не разделяются). В отчёте региона районные показатели даны как медиана районов региона.",
  "Percentiles and medians use the 205 district groups (Namangan city + district combined, never split). In a region report, district indicators are the median of the region's districts."],
m_pm: ["PM2.5: sönggi yillik ACAG taʼsiri va hozirgi CAMS/Open-Meteo surati alohida, sanasi bilan körsatiladi; heç qaçan birlaştirilmaydi va bitta grafik qatoriga qöşilmaydi.",
  "PM2.5: сўнгги йиллик ACAG таъсири ва ҳозирги CAMS/Open-Meteo сурати алоҳида, санаси билан кўрсатилади; ҳеч қачон бирлаштирилмайди ва битта график қаторига қўшилмайди.",
  "PM2.5: sońǵı jıllıq ACAG tásiri hám házirgi CAMS/Open-Meteo súwreti bólek, sánesi menen kórsetiledi; hesh qashan birlestirilmeydi hám bir grafik qatarına qosılmaydı.",
  "PM2.5: последняя годовая экспозиция ACAG и текущий снимок CAMS/Open-Meteo показаны отдельно, с датой; никогда не сшиваются и не попадают в один ряд графика.",
  "PM2.5: the latest annual ACAG exposure and the current CAMS/Open-Meteo snapshot are shown separately and dated; never spliced and never in the same chart series."],
m_missing: ["Yöq qiymat yöq deb qoladi — nol bilan almaştirilmaydi. Sönggi qiymat hisobot sanasidan oldingi eng yangi qiymat, haqiqiy yili bilan.",
  "Йўқ қиймат йўқ деб қолади — нол билан алмаштирилмайди. Сўнгги қиймат ҳисобот санасидан олдинги энг янги қиймат, ҳақиқий йили билан.",
  "Joq mánis joq dep qaladı — nol menen almastırılmaydı. Sońǵı mánis esabat sánesinen aldınǵı eń jańa mánis, haqıyqıy jılı menen.",
  "Отсутствующее значение остаётся отсутствующим и не заменяется нулём. Последнее значение — самое новое до даты отчёта, с его фактическим годом.",
  "Missing stays missing, never replaced by zero. The latest value is the newest at or before the report date, labelled with its actual year."],
m_bounds: ["Çegaralar nomzod tadqiqot geometriyasi, rasmiy emas. Qoraqalpoqça tuman nomlari hali yiğilmagan — özbek lotin nomlari körsatiladi, öylab topilmaydi; qoraqalpoqça matn ona tili tekşiruvini kutmoqda.",
  "Чегаралар номзод тадқиқот геометрияси, расмий эмас. Қорақалпоқча туман номлари ҳали йиғилмаган — ўзбек лотин номлари кўрсатилади, ўйлаб топилмайди; қорақалпоқча матн она тили текширувини кутмоқда.",
  "Shegaralar kandidat izertlew geometriyası, rásmiy emes. Qaraqalpaqsha rayon atları ele jıynalmaǵan — ózbek latın atları kórsetiledi, oylap tabılmaydı; qaraqalpaqsha tekst ana tili tekseriwın kútpekte.",
  "Границы — кандидатная исследовательская геометрия, не официальная. Каракалпакские названия районов ещё не собраны — показаны узбекские латинские, не выдуманные; каракалпакский текст ждёт проверки носителем.",
  "Boundaries are candidate research geometry, not official. Karakalpak district names are not yet sourced — Uzbek Latin names are shown, never invented; Karakalpak text awaits native review."],
m_potential: ["Quyoş, şamol va gidroenergetika — belgilangan salohiyat/resurs konteksti; ekin va qurilgan maydon — belgilangan bosim konteksti. Ular ekologik holat sifatida baholanmaydi.",
  "Қуёш, шамол ва гидроэнергетика — белгиланган салоҳият/ресурс контексти; экин ва қурилган майдон — белгиланган босим контексти. Улар экологик ҳолат сифатида баҳоланмайди.",
  "Quyash, samal hám gidroenergetika — belgilengen potencial/resurs konteksti; egin hám qurılǵan maydan — belgilengen basım konteksti. Olar ekologiyalıq jaǵday sıpatında bahalanbaydı.",
  "Солнце, ветер и гидроэнергетика — обозначенный контекст потенциала/ресурса; пашня и застройка — обозначенный контекст давления. Как экологическое состояние они не оцениваются.",
  "Solar, wind and hydropower are labelled potential/resource context; cropland and built area are labelled pressure context. Neither is scored as ecological state."],
ev_indicator: ["Körsatkiç", "Кўрсаткич", "Kórsetkish", "Показатель", "Indicator"],
ev_when: ["Yil / davr", "Йил / давр", "Jıl / dáwir", "Год / период", "Year / period"],
ev_value: ["Qiymat", "Қиймат", "Mánis", "Значение", "Value"],
ev_geo: ["Geografiya", "География", "Geografiya", "География", "Geography"],
ev_source: ["Manba", "Манба", "Derek", "Источник", "Source"],
map_value: ["tanlangan hudud", "танланган ҳудуд", "saylanǵan aymaq",
  "выбранная территория", "selected territory"],
chart_water: ["Yoğin, buğlaniş va defitsit (mm/yil)", "Ёғин, буғланиш ва дефицит (мм/йил)",
  "Jawın, puwlanıw hám deficit (mm/jıl)", "Осадки, испаряемость и дефицит (мм/год)",
  "Precipitation, evapotranspiration and deficit (mm/year)"],
chart_landcover: ["Yer qoplami tarkibi, 2025 (%)", "Ер қоплами таркиби, 2025 (%)",
  "Jer qaplamı quramı, 2025 (%)", "Состав покрова, 2025 (%)",
  "Land-cover composition, 2025 (%)"],
chart_pm: ["Yillik PM2.5 va tumanlar medianasi (µg/m³)",
  "Йиллик PM2.5 ва туманлар медианаси (мкг/м³)",
  "Jıllıq PM2.5 hám rayonlar medianası (µg/m³)",
  "Годовой PM2.5 и медиана районов (мкг/м³)",
  "Annual PM2.5 and the district median (µg/m³)"],
chart_hazards: ["Xavf indekslari: bazaviy va ssenariylar (0–100)",
  "Хавф индекслари: базавий ва сценарийлар (0–100)",
  "Qáwip indeksleri: bazalıq hám scenariyler (0–100)",
  "Индексы опасности: базовый и сценарии (0–100)",
  "Hazard indices: baseline and scenarios (0–100)"],
chart_gw: ["Yer osti suvi anomaliyasi, milliy (mm)", "Ер ости суви аномалияси, миллий (мм)",
  "Jer astı suwı anomaliyası, milliy (mm)",
  "Аномалия подземных вод, национальная (мм)",
  "Groundwater anomaly, national (mm)"],
chart_potential: ["Salohiyat tumanlar medianasiga nisbatan (%)",
  "Салоҳият туманлар медианасига нисбатан (%)",
  "Potencial rayonlar medianasına salıstırǵanda (%)",
  "Потенциал относительно медианы районов (%)",
  "Potential relative to the district median (%)"],
baseline: ["bazaviy", "базавий", "bazalıq", "базовый", "baseline"],
selected: ["tanlangan", "танланган", "saylanǵan", "выбрано", "selected"],
tuman_link: ["Oçiq Tumanda köriş (ijtimoiy-iqtisodiy körsatkiçlar şuyerda)",
  "Очиқ Туманда кўриш (ижтимоий-иқтисодий кўрсаткичлар шу ерда)",
  "Ashıq Rayonda kóriw (sociallıq-ekonomikalıq kórsetkishler usı jerde)",
  "Смотреть на Ochiq Tuman (социально-экономические показатели там)",
  "See it on Ochiq Tuman (socio-economic indicators live there)"],
loading: ["Hisobot tayyorlanmoqda…", "Ҳисобот тайёрланмоқда…",
  "Esabat tayarlanbaqta…", "Отчёт готовится…", "Preparing the report…"],
};
const R = (k, vars = {}) => {
  let out = (S[k] || [])[LI] || (S[k] || [])[4] || k;
  for (const [name, v] of Object.entries(vars))
    out = out.replaceAll("{" + name + "}", String(v));
  return out;
};

/* ---------- curated ecological sections (scope-guarded) ----------
   Context only: population_context, district_area_context and
   temperature. Cropland/built/emissions are labelled pressure
   context; solar/wind/hydropower labelled potential. No
   socio-economic indicator id may enter this table (checker). */
const SECTIONS = [
  ["water", "water_intro", [
    "baseline_water_stress", "surface_water_permanent_share",
    "surface_water_extent_share", "climatic_water_deficit",
    "era5_precipitation_normal_1991_2020_point",
    "era5_reference_evapotranspiration_et0_normal_1991_2020_point",
    "lake_reservoir_area_share_hydrolakes", "water_withdrawal_total"]],
  ["land", "land_intro", [
    "land_degradation_share_sdg1531", "soil_salinity_share_ece_gt4",
    "soc_stock_0_30cm", "vegetation_fraction_sentinel",
    "vegetation_change", "tree_cover_ge30_share_2000",
    "tree_cover_loss_share_2001_2025", "landcover_rangeland_share_esri",
    "landcover_bare_share_esri", "landcover_trees_share_esri",
    "landcover_crops_share_esri",
    "elevation_mean_copernicus_dem_glo90",
    "slope_share_ge15deg_250m_copernicus_dem_glo90",
    "crop_all173_harvested_area_share_cropgrids",
    "crop_cotton_harvested_area_share_cropgrids",
    "built_up_share_ghsl"]],
  ["air", "air_intro", [
    "pm25_exposure_population_weighted", "summer_lst_population_weighted",
    "cams_dust_concentration_mean_annual_point",
    "cams_dust_days_daily_mean_gt50ug_annual_point",
    "cams_aerosol_optical_depth_mean_annual_point",
    "air_pollutant_emissions"]],
  ["hazards", "hazards_intro", [
    "flood_risk_score", "flood_hazard_undefended_100y_area_share",
    "flood_hazard_undefended_100y_depth_ge1m_area_share",
    "landslide_susceptibility_high_share"]],
  ["biodiversity", "bio_intro", [
    "biodiversity_intactness_msa", "ecoregion_dominant_name",
    "ecoregion_dominant_share", "protected_areas", "forest_area"]],
  ["climate", "climate_intro", [
    "chelsa_precipitation_january_1981_2010",
    "chelsa_precipitation_july_1981_2010",
    "cmip6_precipitation_change_pct_2041_2060_vs_1995_2014_ssp245_nex",
    "cmip6_precipitation_change_pct_2041_2060_vs_1995_2014_ssp585_nex",
    "era5_soil_moisture_0_7cm_annual_point",
    "koppen_geiger_dominant_class_1991_2020",
    "koppen_geiger_dominant_class_2041_2070_ssp245",
    "groundwater_storage_anomaly_g3p"]],
  ["potential", "potential_intro", [
    "solar_pv_potential", "solar_ghi_point",
    "wind_capacity_factor_iec3_100m", "wind_power_density_100m",
    "wind_yield_3mw_theoretical", "wind_speed_100m_mean",
    "hydropower_operating_capacity_mw",
    "hydropower_planned_capacity_mw"]],
];
const PRESSURE = new Set(["landcover_crops_share_esri",
  "crop_all173_harvested_area_share_cropgrids",
  "crop_cotton_harvested_area_share_cropgrids", "built_up_share_ghsl",
  "air_pollutant_emissions", "water_withdrawal_total"]);
const POTENTIAL = new Set(SECTIONS.find(s => s[0] === "potential")[2]);
const HAZARDS = ["heat_waves", "dust_storms", "flood_extreme_precip",
                 "precip_agriculture", "glacier_runoff"];
const HAZARD_KEYS = {heat_waves: "hz_heat", dust_storms: "hz_dust",
  flood_extreme_precip: "hz_flood", precip_agriculture: "hz_precip",
  glacier_runoff: "hz_glacier"};

let CODE, IS_DISTRICT, REGION, TITLE, D = {}, HZ, GW;
const pctile = (v, all) => {
  const vals = [...all.values()].filter(x => typeof x === "number");
  if (v == null || !vals.length) return null;
  return Math.round(100 * vals.filter(x => x < v).length / vals.length);
};
const levelOf = p => p == null ? R("level_mid")
  : p >= 75 ? R("level_high") : p >= 40 ? R("level_mid") : R("level_low");
const levelInv = p => p == null ? R("level_mid")
  : p <= 25 ? R("level_low") : p <= 60 ? R("level_mid") : R("level_high");

function regionDistrictCodes() {
  return OE.names().districts.filter(d => d.region_code === REGION)
    .map(d => d.soato_code);
}
/* One indicator resolved for the chosen territory. District: its own
   value (Namangan combined group kept combined). Region: median of
   its districts for district series (labelled, with n and range),
   the region value for regional series, national context as-is. */
function compute(m, s) {
  const all = OE.latestAll(s);
  const cat = OE.isCategorical(m);
  let val = null, when = "", note = "", n = null, range = null;
  if (m.spatial_support === "regional_context") {
    const l = OE.latest(s, REGION);
    if (l) { val = l.value; when = OE.whenLabel(m, l); }
  } else if (m.spatial_support === "national_context" ||
             m.spatial_support === "aral_window_context") {
    const l = OE.latest(s, "1700");
    if (l) { val = l.value; when = OE.whenLabel(m, l); }
  } else if (IS_DISTRICT) {
    const l = OE.latest(s, CODE);
    if (l) { val = l.value; when = OE.whenLabel(m, l); }
    if (OE.resolveKey(s, CODE).includes("+"))
      note = T("combined_namangan");
  } else {
    const vals = regionDistrictCodes()
      .map(c => OE.mapValue(all, c)).filter(v => v != null);
    n = vals.length;
    if (cat) {
      const counts = {};
      vals.forEach(v => counts[v] = (counts[v] || 0) + 1);
      val = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
    } else if (vals.length) {
      val = OE.median(vals);
      range = [Math.min(...vals), Math.max(...vals)];
    }
    when = s.years && s.years.length
      ? String(s.years[s.years.length - 1]) : OE.periodOf(m);
    note = R("region_median_note", {n});
  }
  const numeric = typeof val === "number";
  return {m, s, val, when, note, n, range, all,
          med: cat ? null : OE.median([...all.values()]
            .filter(v => typeof v === "number")),
          pct: numeric && m.rankable !== false ? pctile(val, all) : null};
}
async function loadIndicator(id) {
  const m = OE.meta(id);
  D[id] = compute(m, await OE.series(id));
  return D[id];
}
const v1 = (id, digits = 1) => {
  const d = D[id];
  if (!d || d.val == null) return "—";
  if (typeof d.val !== "number") return OE.catLabel(d.m, d.val);
  return new Intl.NumberFormat(OE.locale(),
    {minimumFractionDigits: digits, maximumFractionDigits: digits})
    .format(d.val);
};
const pctText = d => d.pct == null ? "—"
  : R("pctile", {p: d.pct});

function rowHtml(id) {
  const d = D[id], m = d.m;
  const tag = PRESSURE.has(id) ? ` · ${esc(R("pressure_label"))}`
    : POTENTIAL.has(id) ? ` · ${esc(R("exposure_label"))}` : "";
  const bench = [];
  if (d.med != null && typeof d.val === "number")
    bench.push(`${m.spatial_support === "regional_context"
      ? T("median_region") : R("median_word")}: ${fmtVal(d.med)}`);
  if (d.pct != null) bench.push(pctText(d));
  if (d.range) bench.push(`${R("range_word")}: ${fmtVal(d.range[0])}–${fmtVal(d.range[1])}`);
  if (d.note) bench.push(d.note);
  return `<article class="row"><div class="rhead">` +
    `<div class="rname">${esc(OE.indLabel(m))}<small>${OE.geoBadge(m)}${tag} · ${esc(T("source"))}: ${esc(m.source)}</small></div>` +
    `<div class="rval">${d.val == null ? "—" : fmtInd(m, d.val) + " <small>" + esc(OE.unitLabel(m)) + "</small>"}</div></div>` +
    `<div class="rmeta">${esc(d.when || T("no_data"))}${bench.length ? " · " + esc(bench.join(" · ")) : ""}</div></article>`;
}

/* ---------- charts (real values, labelled) ---------- */
function barChart(items, unit) {
  const w = 860, h = 300, padL = 70, padB = 54, padT = 26;
  const max = Math.max(...items.map(i => i.value), 1) * 1.12;
  const bw = (w - padL - 30) / items.length;
  let out = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(unit)}" class="report-chart">`;
  items.forEach((it, i) => {
    const bh = (h - padT - padB) * it.value / max;
    const x = padL + i * bw + bw * .18, y = h - padB - bh;
    out += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(bw * .64).toFixed(1)}" height="${bh.toFixed(1)}" style="fill:${it.colour}"><title>${esc(it.label)}: ${fmtVal(it.value)} ${esc(unit)}</title></rect>` +
      `<text x="${(x + bw * .32).toFixed(1)}" y="${(y - 7).toFixed(1)}" text-anchor="middle" style="font:600 15px sans-serif;fill:#15344e">${fmtVal(it.value)}</text>` +
      `<text x="${(x + bw * .32).toFixed(1)}" y="${h - padB + 22}" text-anchor="middle" style="font:13px sans-serif;fill:#43525e">${esc(it.label)}</text>`;
  });
  out += `<text x="${padL}" y="17" style="font:12px sans-serif;fill:#5a7186">${esc(unit)}</text></svg>`;
  return out;
}
function lineChart(pts, medPts, unit) {
  const w = 860, h = 320, padL = 64, padR = 20, padT = 24, padB = 40;
  const xs = pts.map(p => +p[0]);
  const ys = [...pts, ...medPts].map(p => p[1]);
  const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
  const y1 = Math.max(...ys) * 1.1, y0 = 0;
  const X = x => padL + (w - padL - padR) * (x - x0) / Math.max(1, x1 - x0);
  const Y = y => h - padB - (h - padT - padB) * (y - y0) / Math.max(1e-9, y1 - y0);
  const path = ps => ps.map((p, i) =>
    (i ? "L" : "M") + X(+p[0]).toFixed(1) + " " + Y(p[1]).toFixed(1)).join("");
  let grid = "";
  for (const gy of [0, y1 / 2, y1 / 1.1])
    grid += `<line x1="${padL}" y1="${Y(gy)}" x2="${w - padR}" y2="${Y(gy)}" style="stroke:#d7dee6"/>` +
      `<text x="${padL - 7}" y="${Y(gy) + 4}" text-anchor="end" style="font:12px sans-serif;fill:#5a7186">${fmtVal(gy)}</text>`;
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(unit)}" class="report-chart">` + grid +
    `<path d="${path(medPts)}" style="fill:none;stroke:#8aa0b2;stroke-width:2;stroke-dasharray:6 4"/>` +
    `<path d="${path(pts)}" style="fill:none;stroke:#5e2a72;stroke-width:2.6"/>` +
    pts.map(p => `<circle cx="${X(+p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="3.4" style="fill:#5e2a72"><title>${p[0]}: ${fmtVal(p[1])} ${esc(unit)}</title></circle>`).join("") +
    `<text x="${padL}" y="${h - 12}" style="font:12px sans-serif;fill:#5a7186">${x0}</text>` +
    `<text x="${w - padR}" y="${h - 12}" text-anchor="end" style="font:12px sans-serif;fill:#5a7186">${x1}</text>` +
    `<text x="${w - padR}" y="17" text-anchor="end" style="font:12px sans-serif;fill:#5a7186">${esc(TITLE)} · ${esc(R("median_word"))} · ${esc(unit)}</text></svg>`;
}
function hazardValue(id, view) {
  const values = (HZ.hazards[id].views[view] || {}).values || {};
  if (IS_DISTRICT) {
    const key = Object.keys(values).find(k => k.split("+").includes(CODE));
    return key ? values[key] : null;
  }
  const vals = regionDistrictCodes()
    .map(c => values[Object.keys(values).find(k => k.split("+").includes(c))])
    .filter(v => v != null);
  return vals.length ? OE.median(vals) : null;
}
function hazardChart() {
  const w = 860, h = 340, padL = 310, padB = 30, padT = 30;
  const views = [["baseline", "#c96a1e", R("baseline")],
                 ["ssp245", "#a8321e", "SSP2-4.5"],
                 ["ssp585", "#5e2a72", "SSP5-8.5"]];
  let out = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(R("chart_hazards"))}" class="report-chart">`;
  views.forEach(([view, colour, label], i) => {
    const x = padL + i * 150;
    out += `<rect x="${x}" y="8" width="16" height="10" style="fill:${colour}"/><text x="${x + 22}" y="18" style="font:13px sans-serif;fill:#43525e">${esc(label)}</text>`;
  });
  HAZARDS.forEach((id, i) => {
    const y = padT + i * 58;
    out += `<text x="${padL - 12}" y="${y + 26}" text-anchor="end" style="font:13px sans-serif;fill:#15344e">${esc(T(HAZARD_KEYS[id]))}</text>`;
    views.forEach(([view, colour], j) => {
      const v = hazardValue(id, view);
      if (v == null) return;
      const bw = (w - padL - 80) * v / 100;
      out += `<rect x="${padL}" y="${y + j * 15}" width="${bw.toFixed(1)}" height="11" style="fill:${colour}"><title>${esc(T(HAZARD_KEYS[id]))} ${view}: ${fmtVal(v)}</title></rect>` +
        `<text x="${(padL + bw + 7).toFixed(1)}" y="${y + j * 15 + 10}" style="font:12px sans-serif;fill:#43525e">${fmtVal(v)}</text>`;
    });
  });
  return out + `</svg>`;
}
function landcoverChart() {
  const classes = [
    ["landcover_rangeland_share_esri", "#b5d99c"],
    ["landcover_bare_share_esri", "#e3c98f"],
    ["landcover_crops_share_esri", "#f5c04e"],
    ["landcover_trees_share_esri", "#1e6b34"],
    ["landcover_water_share_esri", "#4a90c2"],
    ["landcover_built_share_esri", "#9b59b6"],
    ["landcover_flooded_vegetation_share_esri", "#3d9970"],
    ["landcover_snow_ice_share_esri", "#d7dee6"]];
  const w = 860, h = 150;
  let x = 10, rects = "", legend = "";
  classes.forEach(([id, colour], i) => {
    const v = D[id]?.val || 0;
    const bw = (w - 20) * v / 100;
    if (bw > 0)
      rects += `<rect x="${x.toFixed(1)}" y="34" width="${bw.toFixed(1)}" height="42" style="fill:${colour}"><title>${esc(OE.indLabel(D[id].m))}: ${fmtVal(v)}%</title></rect>`;
    x += bw;
    const lx = 10 + (i % 4) * 215, ly = 104 + Math.floor(i / 4) * 24;
    legend += `<rect x="${lx}" y="${ly - 10}" width="14" height="10" style="fill:${colour}"/><text x="${lx + 20}" y="${ly}" style="font:12px sans-serif;fill:#43525e">${esc(OE.indLabel(D[id].m))} ${fmtVal(v)}%</text>`;
  });
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(R("chart_landcover"))}" class="report-chart">${rects}${legend}</svg>`;
}
/* Choropleth with the chosen territory outlined; legend carries the
   selected value and the district median. */
function mapBlock(id, paletteTheme) {
  const d = D[id];
  return `<div class="mapframe report-map"><svg id="report-map-${id}" role="group" aria-label="${esc(OE.indLabel(d.m))}"></svg></div>` +
    `<p class="mapcaption" id="report-cap-${id}"></p>`;
}
function drawReportMap(id) {
  const d = D[id], svg = document.getElementById("report-map-" + id);
  if (!svg) return;
  const scale = OE.drawChoropleth(svg, d.m, d.s, 980, 560);
  svg.querySelectorAll("path.district").forEach(p => {
    const group = p.dataset.group || p.dataset.code || "";
    const sel = IS_DISTRICT ? group.split("+").includes(CODE)
                            : group.slice(0, 4) === REGION;
    if (sel) p.classList.add("report-selected");
  });
  const pal = OE.indPalette(id) || OE.palette(d.m.theme);
  document.getElementById("report-cap-" + id).innerHTML =
    `<b>${esc(OE.indLabel(d.m))}</b>${OE.periodOf(d.m) ? " · " + esc(OE.periodOf(d.m)) : ""} · ` +
    `<span class="legend">${fmtVal(scale.lo)} ` +
    pal.map(c => `<span class="sw" style="background:${c}"></span>`).join("") +
    ` ${fmtVal(scale.hi)} ${esc(OE.unitLabel(d.m))} · ` +
    `<span class="sw" style="background:#d9d9d9"></span> ${esc(T("no_data"))}</span><br>` +
    `<small>${esc(R("map_value"))}: <b>${d.val == null ? "—" : fmtInd(d.m, d.val) + " " + esc(OE.unitLabel(d.m))}</b>` +
    (d.med != null ? ` · ${esc(R("median_word"))}: ${fmtVal(d.med)}` : "") +
    ` · ${esc(T("source"))}: ${esc(d.m.source)}</small>`;
}

/* ---------- report assembly ---------- */
function coreBullets() {
  const stress = D.baseline_water_stress, deg = D.land_degradation_share_sdg1531,
        pm = D.pm25_exposure_population_weighted, msa = D.biodiversity_intactness_msa;
  const topHaz = HAZARDS.map(id => [id, hazardValue(id, "baseline")])
    .filter(([, v]) => v != null).sort((a, b) => b[1] - a[1])[0];
  const potPct = Math.max(D.solar_pv_potential.pct ?? 0,
                          D.wind_capacity_factor_iec3_100m.pct ?? 0);
  const item = (claim, ev, sec) =>
    `<li><b>${esc(claim)}.</b> ${esc(ev)} <a href="#report-${sec}">§</a></li>`;
  return `<ul class="core-list">` +
    item(R("b_water_claim", {level: levelOf(pctile(stress.val, stress.all))}),
      R("b_water_ev", {stress: v1("baseline_water_stress", 2),
        pct: pctText({...stress, pct: pctile(stress.val, stress.all)}),
        deficit: v1("climatic_water_deficit", 0),
        perm: v1("surface_water_permanent_share", 2)}), "water") +
    item(R("b_land_claim", {level: levelOf(deg.pct)}),
      R("b_land_ev", {deg: v1("land_degradation_share_sdg1531"),
        pct: pctText(deg), med: fmtVal(deg.med),
        sal: v1("soil_salinity_share_ece_gt4")}), "land") +
    item(R("b_air_claim", {level: levelOf(pm.pct)}),
      R("b_air_ev", {pm: v1("pm25_exposure_population_weighted", 2),
        year: pm.when, med: fmtVal(pm.med)}), "air") +
    item(R("b_haz_claim", {name: T(HAZARD_KEYS[topHaz[0]])}),
      R("b_haz_ev", {idx: fmtVal(topHaz[1]),
        heat: fmtVal(hazardValue("heat_waves", "ssp245"))}), "hazards") +
    item(R("b_bio_claim", {level: levelInv(msa.pct)}),
      R("b_bio_ev", {msa: v1("biodiversity_intactness_msa", 2),
        pct: pctText(msa), eco: v1("ecoregion_dominant_name")}), "biodiversity") +
    item(R("b_pot_claim", {level: levelOf(potPct)}),
      R("b_pot_ev", {pv: v1("solar_pv_potential", 0),
        cf: v1("wind_capacity_factor_iec3_100m")}), "potential") +
    `</ul>`;
}
function sectionIntro(id) {
  const vars = {
    water: {precip: v1("era5_precipitation_normal_1991_2020_point", 0),
      et0: v1("era5_reference_evapotranspiration_et0_normal_1991_2020_point", 0),
      deficit: v1("climatic_water_deficit", 0)},
    land: {deg: v1("land_degradation_share_sdg1531"),
      sal: v1("soil_salinity_share_ece_gt4"), soc: v1("soc_stock_0_30cm")},
  }[id] || {};
  const key = SECTIONS.find(s => s[0] === id)[1];
  return `<p class="report-intro">${esc(R(key, vars))}</p>`;
}
function sectionExtra(id) {
  if (id === "water")
    return `<h3>${esc(R("chart_water"))}</h3>` + barChart([
      {label: OE.indLabel(D.era5_precipitation_normal_1991_2020_point.m),
       value: D.era5_precipitation_normal_1991_2020_point.val || 0, colour: "#4a90c2"},
      {label: OE.indLabel(D.era5_reference_evapotranspiration_et0_normal_1991_2020_point.m),
       value: D.era5_reference_evapotranspiration_et0_normal_1991_2020_point.val || 0, colour: "#e07b2a"},
      {label: OE.indLabel(D.climatic_water_deficit.m),
       value: D.climatic_water_deficit.val || 0, colour: "#a8321e"}], "mm") +
      mapBlock("baseline_water_stress");
  if (id === "land")
    return `<h3>${esc(R("chart_landcover"))}</h3>` + landcoverChart() +
      mapBlock("land_degradation_share_sdg1531");
  if (id === "air") {
    const pm = D.pm25_exposure_population_weighted;
    let pts, medPts;
    if (IS_DISTRICT) pts = OE.points(pm.s, CODE);
    else pts = pm.s.years.map((y, i) => [y, OE.median(
      regionDistrictCodes().map(c => {
        const v = pm.s.values[OE.resolveKey(pm.s, c)];
        return Array.isArray(v) ? v[i] : null;
      }).filter(v => v != null))]).filter(p => p[1] != null);
    medPts = pm.s.years.map((y, i) => [y, OE.median(
      Object.values(pm.s.values).map(v => Array.isArray(v) ? v[i] : null)
        .filter(v => v != null))]);
    return `<h3>${esc(R("chart_pm"))}</h3>` +
      lineChart(pts, medPts, OE.unitLabel(pm.m)) +
      `<div class="snapshot" id="pm-snapshot"><h3>${esc(R("pm_now"))}</h3>` +
      `<p class="snapshot-value" id="pm-now-value">—</p>` +
      `<p class="note" id="pm-now-note">${esc(R("loading"))}</p></div>` +
      mapBlock("pm25_exposure_population_weighted");
  }
  if (id === "hazards")
    return `<h3>${esc(R("chart_hazards"))}</h3>` + hazardChart() +
      `<div class="rows">` + HAZARDS.map(hid =>
        `<article class="row"><div class="rhead"><div class="rname">${esc(T(HAZARD_KEYS[hid]))}` +
        `<small>${esc(R("exposure_label"))} · IMRS/HSE · ${esc(T("hazard_index"))} 0–100</small></div>` +
        `<div class="rval">${fmtVal(hazardValue(hid, "baseline"))}</div></div>` +
        `<div class="rmeta">${esc(R("baseline"))}` +
        (hazardValue(hid, "ssp245") != null
          ? ` · SSP2-4.5: ${fmtVal(hazardValue(hid, "ssp245"))} · SSP5-8.5: ${fmtVal(hazardValue(hid, "ssp585"))}`
          : ` · ${esc(T("hazard_current_only"))}`) + `</div></article>`).join("") +
      `</div>`;
  if (id === "biodiversity")
    return mapBlock("biodiversity_intactness_msa");
  if (id === "climate")
    return `<h3>${esc(R("chart_gw"))}</h3><div class="mapframe" id="report-gw"></div>` +
      `<p class="mapcaption"><b>${esc(R("gw_trend"))}</b><br><small>` +
      esc(R("gw_note", {trend: fmtVal(GW.trend_2003_2022_mm_per_year),
                        se: fmtVal(GW.trend_se_mm_per_year)})) +
      `<br>${esc(T("source"))}: ${esc(GW.source)}</small></p>` +
      mapBlock("cmip6_precipitation_change_pct_2041_2060_vs_1995_2014_ssp245_nex");
  if (id === "potential") {
    const rel = id2 => D[id2].med ? Math.round(100 * D[id2].val / D[id2].med) : 0;
    return `<h3>${esc(R("chart_potential"))}</h3>` + barChart([
      {label: OE.indLabel(D.solar_pv_potential.m), value: rel("solar_pv_potential"), colour: "#fd8d3c"},
      {label: OE.indLabel(D.wind_capacity_factor_iec3_100m.m), value: rel("wind_capacity_factor_iec3_100m"), colour: "#74a9cf"},
      {label: OE.indLabel(D.wind_yield_3mw_theoretical.m), value: rel("wind_yield_3mw_theoretical"), colour: "#0570b0"}], "%") +
      mapBlock("solar_pv_potential");
  }
  return "";
}
function watchlist() {
  const concern = [
    ["baseline_water_stress", "water"], ["climatic_water_deficit", "water"],
    ["land_degradation_share_sdg1531", "land"],
    ["soil_salinity_share_ece_gt4", "land"],
    ["pm25_exposure_population_weighted", "air"],
    ["cams_dust_days_daily_mean_gt50ug_annual_point", "air"],
    ["flood_hazard_undefended_100y_area_share", "hazards"],
    ["landslide_susceptibility_high_share", "hazards"]];
  const items = concern.map(([id, sec]) => ({id, sec, d: D[id],
      p: pctile(D[id].val, D[id].all)}))
    .filter(x => x.p != null).sort((a, b) => b.p - a.p).slice(0, 4);
  const msa = D.biodiversity_intactness_msa;
  return `<p class="report-intro">${esc(R("watch_intro"))}</p><ul class="core-list">` +
    items.map(x => `<li><b>${esc(OE.indLabel(x.d.m))}:</b> ` +
      `${fmtInd(x.d.m, x.d.val)} ${esc(OE.unitLabel(x.d.m))} (${esc(R("pctile", {p: x.p}))}) ` +
      `<a href="#report-${x.sec}">§</a></li>`).join("") +
    (msa.pct != null && msa.pct <= 40
      ? `<li><b>${esc(OE.indLabel(msa.m))}:</b> ${fmtInd(msa.m, msa.val)} ` +
        `${esc(OE.unitLabel(msa.m))} (${esc(pctText(msa))}) <a href="#report-biodiversity">§</a></li>` : "") +
    `</ul><h3>${esc(R("gaps_title"))}</h3><ul class="core-list">` +
    ["gap1", "gap2", "gap3", "gap4"].map(k => `<li>${esc(R(k))}</li>`).join("") +
    `</ul>`;
}
function evidenceRows() {
  const rows = [];
  const add = (label, when, value, geo, source) =>
    rows.push({label, when, value, geo, source});
  for (const [, , ids] of SECTIONS)
    for (const id of ids) {
      const d = D[id];
      add(OE.indLabel(d.m), d.when,
        d.val == null ? "—" : fmtInd(d.m, d.val) + " " + OE.unitLabel(d.m),
        T("geo_" + d.m.spatial_support) + (d.note ? "; " + d.note : "") +
        (PRESSURE.has(id) ? "; " + R("pressure_label") : "") +
        (POTENTIAL.has(id) ? "; " + R("exposure_label") : ""),
        d.m.source);
    }
  for (const hid of HAZARDS)
    add(T(HAZARD_KEYS[hid]), R("baseline") + " / SSP2-4.5 / SSP5-8.5",
      [hazardValue(hid, "baseline"), hazardValue(hid, "ssp245"),
       hazardValue(hid, "ssp585")].map(v => v == null ? "—" : fmtVal(v)).join(" / ") +
      " (0–100)", R("exposure_label"), "IMRS/HSE Atlas (2026), Plate IX");
  add(R("gw_trend"), "2003–2022",
    `${fmtVal(GW.trend_2003_2022_mm_per_year)} ± ${fmtVal(GW.trend_se_mm_per_year)} mm`,
    T("geo_national_context"), GW.source);
  return rows;
}
function centroid() {
  const feats = OE.geo().features.filter(f =>
    IS_DISTRICT ? f.properties.map_group.split("+").includes(CODE)
                : f.properties.map_group.slice(0, 4) === REGION);
  const pts = feats.map(OE.featCentroid).filter(Boolean);
  return [pts.reduce((a, p) => a + p[1], 0) / pts.length,
          pts.reduce((a, p) => a + p[0], 0) / pts.length];
}
async function liveSnapshot() {
  const [lat, lon] = centroid();
  const dateFmt = {format: d => d.toISOString().slice(0, 16).replace("T", " ")};
  try {
    const r = await fetch("https://air-quality-api.open-meteo.com/v1/air-quality" +
      `?latitude=${lat}&longitude=${lon}&current=pm2_5,dust&timezone=Asia%2FTashkent`);
    const d = await r.json();
    if (!r.ok || !Number.isFinite(d.current?.pm2_5)) throw new Error("aq");
    const when = String(d.current.time).replace("T", " ");
    document.getElementById("pm-now-value").innerHTML =
      `PM2.5 ${fmt.format(d.current.pm2_5)} <small>µg/m³</small>` +
      (Number.isFinite(d.current.dust)
        ? ` · ${esc(R("dust_now"))} ${fmt.format(d.current.dust)} <small>µg/m³</small>` : "");
    document.getElementById("pm-now-note").textContent =
      R("pm_now_note", {when});
    const ev = document.getElementById("evidence-snapshot");
    if (ev) ev.textContent = `PM2.5 ${fmt.format(d.current.pm2_5)} µg/m³ · ${when}`;
  } catch (e) {
    const el = document.getElementById("pm-now-note");
    if (el) el.textContent = R("pm_now_fail");
  }
  try {
    const r = await fetch("https://api.open-meteo.com/v1/forecast" +
      `?latitude=${lat}&longitude=${lon}&current=temperature_2m&timezone=Asia%2FTashkent`);
    const d = await r.json();
    const el = document.getElementById("report-temp-now");
    if (el && Number.isFinite(d.current?.temperature_2m))
      el.innerHTML = fmt.format(d.current.temperature_2m) + " <small>°C</small>";
    const meta = document.getElementById("report-temp-meta");
    if (meta && d.current?.time)
      meta.textContent = String(d.current.time).replace("T", " ") + " · Open-Meteo";
  } catch (e) { /* context tile stays — */ }
}
async function render(code) {
  CODE = code; IS_DISTRICT = code.length === 7;
  REGION = IS_DISTRICT ? code.slice(0, 4) : code;
  TITLE = IS_DISTRICT ? OE.districtName(code) : OE.regionName(code);
  OE.renderChrome("index.html");
  document.title = `${TITLE} — ${R("title")} — ${T("site_name")}`;
  document.getElementById("app").innerHTML =
    `<p class="note">${esc(R("loading"))}</p>`;
  const ids = [...new Set([
    "population_context", "district_area_context",
    "chelsa_temperature_january_1981_2010",
    "chelsa_temperature_july_1981_2010",
    "landcover_water_share_esri", "landcover_built_share_esri",
    "landcover_flooded_vegetation_share_esri",
    "landcover_snow_ice_share_esri",
    ...SECTIONS.flatMap(s => s[2])])];
  await Promise.all(ids.map(loadIndicator));
  [HZ, GW] = await Promise.all([OE.loadJSON("data/climate_hazards.json"),
                                OE.loadJSON("data/groundwater_g3p.json")]);
  /* population/area context: sums for a region, own value for a district */
  const ctxSum = id => {
    const d = D[id];
    if (IS_DISTRICT) return d.val;
    const vals = regionDistrictCodes()
      .map(c => OE.mapValue(d.all, c)).filter(v => v != null);
    return vals.reduce((a, b) => a + b, 0);
  };
  const today = new Date().toISOString().slice(0, 10);
  const jan = D.chelsa_temperature_january_1981_2010,
        jul = D.chelsa_temperature_july_1981_2010;
  let html =
    `<p class="backline no-print"><a href="${OE.profileUrl(code)}">${esc(R("profile_link"))}</a></p>` +
    OE.locatorHtml(TITLE, REGION, IS_DISTRICT) +
    (LANG === "kaa" ? `<p class="note">${esc(T("kaa_names_note"))}</p>` : "") +
    `<h2 class="report-title">${esc(R("title"))}</h2><div class="rule"></div>` +
    `<p class="tagline">${esc(R("subtitle"))}</p>` +
    `<p class="note">${esc(R("generated"))}: ${esc(today)} · ${esc(T("site_name"))}</p>` +
    `<p class="report-actions no-print"><button type="button" id="report-print">${esc(R("print"))}</button>` +
    `<button type="button" id="report-csv">${esc(R("csv"))}</button></p>` +
    `<div class="context">` +
    `<div class="ctx"><div class="lab">${esc(R("context_pop"))}</div><strong>${fmtVal(ctxSum("population_context"))} <small>${esc(OE.unitLabel(D.population_context.m))}</small></strong><div class="meta">${esc(D.population_context.when)}${IS_DISTRICT ? "" : " · " + esc(R("sum_districts"))}</div></div>` +
    `<div class="ctx"><div class="lab">${esc(R("context_area"))}</div><strong>${fmtVal(ctxSum("district_area_context"))} <small>km²</small></strong><div class="meta">${IS_DISTRICT ? "" : esc(R("sum_districts"))}</div></div>` +
    `<div class="ctx"><div class="lab">${esc(R("context_temp_now"))}</div><strong id="report-temp-now">—</strong><div class="meta" id="report-temp-meta">Open-Meteo</div></div>` +
    `<div class="ctx"><div class="lab">${esc(R("context_temp_norm"))}</div><strong>${fmtVal(jan.val)} / ${fmtVal(jul.val)} <small>°C</small></strong><div class="meta">${esc(R("jan_jul"))}</div></div>` +
    `</div>` +
    `<section class="report-section" id="report-core"><h2>${esc(R("core"))}</h2>` +
    `<p class="report-intro">${esc(R("core_note"))}</p>${coreBullets()}</section>`;
  for (const [id] of SECTIONS)
    html += `<section class="report-section" id="report-${id}"><h2>${esc(R(id))}</h2>` +
      sectionIntro(id) + sectionExtra(id) +
      `<div class="rows">${SECTIONS.find(s => s[0] === id)[2].map(rowHtml).join("")}</div></section>`;
  const ev = evidenceRows();
  html += `<section class="report-section" id="report-priorities"><h2>${esc(R("priorities"))}</h2>${watchlist()}</section>` +
    `<section class="report-section" id="report-methods"><h2>${esc(R("methods"))}</h2><ul class="core-list">` +
    ["m_scope", "m_modelled", "m_pct", "m_pm", "m_missing", "m_potential", "m_bounds"]
      .map(k => `<li>${esc(R(k))}</li>`).join("") + `</ul>` +
    `<p class="note"><a href="${OE.tumanUrl(code)}">${esc(R("tuman_link"))}</a></p></section>` +
    `<section class="report-section" id="report-evidence"><h2>${esc(R("evidence"))}</h2>` +
    `<div class="tablewrap"><table><thead><tr><th>${esc(R("ev_indicator"))}</th>` +
    `<th>${esc(R("ev_when"))}</th><th>${esc(R("ev_value"))}</th>` +
    `<th>${esc(R("ev_geo"))}</th><th>${esc(R("ev_source"))}</th></tr></thead><tbody>` +
    ev.map(r => `<tr><td>${esc(r.label)}</td><td>${esc(r.when)}</td>` +
      `<td>${esc(r.value)}</td><td>${esc(r.geo)}</td><td>${esc(r.source)}</td></tr>`).join("") +
    `<tr><td>${esc(R("pm_now"))}</td><td id="evidence-snapshot">—</td>` +
    `<td>—</td><td>${esc(T("geo_point_station"))}</td>` +
    `<td>CAMS / Open-Meteo</td></tr>` +
    `</tbody></table></div></section>`;
  document.getElementById("app").innerHTML = html;
  OE.drawLocator(code, REGION, "report");  /* neighbours -> report */
  for (const id of ["baseline_water_stress", "land_degradation_share_sdg1531",
                    "pm25_exposure_population_weighted",
                    "biodiversity_intactness_msa",
                    "cmip6_precipitation_change_pct_2041_2060_vs_1995_2014_ssp245_nex",
                    "solar_pv_potential"])
    drawReportMap(id);
  const gwEl = document.getElementById("report-gw");
  if (gwEl) gwEl.innerHTML = OE.gwChartSvg(GW);
  document.getElementById("report-print")
    .addEventListener("click", () => window.print());
  document.getElementById("report-csv").addEventListener("click", () => {
    const q = v => '"' + String(v ?? "").replaceAll('"', '""') + '"';
    const csv = [["indicator", "year_or_period", "value", "geography", "source"],
      ...ev.map(r => [r.label, r.when, r.value, r.geo, r.source])]
      .map(r => r.map(q).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + csv],
      {type: "text/csv;charset=utf-8"}));
    a.download = `ecoatlas-report-${code}-${LANG}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  });
  liveSnapshot();
}
window.OEReport = {render};
})();
