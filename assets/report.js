/* Ochiq EcoAtlas detailed district ecological report (v1.4.0).
   All 75 series in seven themes under three labelled evidence
   levels (1 district, 2 containing region/basin/ecoregion/named
   place, 3 national); level 2/3 never a district measurement,
   never allocated. UNEP (2025) region/basin/national rows are
   level 2/3 context on exact region match only, linked to
   unep.html, acknowledged, not copied wholesale.
   Chosen district (or region) report, client-side, five languages:
   core argument bullets first, then water / land / air / hazards /
   biodiversity / climate / context, UNEP context, cross-boundary
   context, risks/assets, gaps, methods, evidence table + CSV
   with evidence_level.
   Ecological only: context is population, area and temperature
   only; no socio-economic indicators or sections (those live on
   Ochiq Tuman, crosslinked only). Latest annual ACAG PM2.5 and the
   current CAMS/Open-Meteo snapshot are shown separately, dated,
   never spliced. Deep link: ?soato=<code>&report=analytical.
   v0.9.4 citations: rows/captions/evidence table show period/year
   and unit only, no per-indicator source names; one discreet
   Sources link (evidence section + footer) to the full citations
   on the Data page; the evidence CSV download keeps full source.
   Caveat notes stay visible beside the figures.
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
subtitle: ["Barça 75 qator, uç dalil darajasi bilan. Faqat ekologik; kontekst: aholi, maydon, harorat.",
  "Фақат экологик кўрсаткичлар. Контекст: аҳоли, майдон, ҳарорат.",
  "Tek ekologiyalıq kórsetkishler. Kontekst: xalıq, maydan, temperatura.",
  "Все 75 рядов с тремя уровнями доказательств. Только экология; контекст: население, площадь, температура.",
  "All 75 series under three evidence levels. Ecological only; context: population, area, temperature."],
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
climate: ["Iqlim va harorat", "Иқлим ва ҳарорат",
  "Klimat hám temperatura", "Климат и температура",
  "Climate and temperature"],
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
b_water_ev: ["Bazaviy suv stressi {stress} ball (0–5, modellaştirilgan havza, 2-daraja); iqlimiy suv defitsiti {deficit} mm/yil; doimiy sirt suvi maydonning {perm}%.",
  "Базавий сув стресси {stress} балл (0–5, моделлаштирилган ҳавза, 2-даража); иқлимий сув дефицити {deficit} мм/йил; доимий сирт суви майдоннинг {perm}%.",
  "Bazalıq suw stressi {stress} ball (0–5, modellestirilgen basseyn, 2-dáreje); klimatlıq suw deficiti {deficit} mm/jıl; turaqlı bet suwı maydannıń {perm}%.",
  "Базовый водный стресс {stress} балла (0–5, модельный бассейн, уровень 2); климатический водный дефицит {deficit} мм/год; постоянные поверхностные воды — {perm}% площади.",
  "Baseline water stress {stress} (0–5, modelled basin, level 2); climatic water deficit {deficit} mm/year; permanent surface water covers {perm}% of the area."],
b_land_claim: ["Yer degradatsiyasi: {level}", "Ер деградацияси: {level}",
  "Jer degradaciyası: {level}", "Деградация земель: {level}",
  "Land degradation: {level}"],
b_land_ev: ["Degradatsiyalangan yer {deg}% (tumanlar medianasi {med}%); şörlaniş (ECe>4) {sal}%.",
  "Деградацияланган ер {deg}% (туманлар медианаси {med}%); шўрланиш (ECe>4) {sal}%.",
  "Degradaciyalanǵan jer {deg}% (rayonlar medianası {med}%); duzlanıw (ECe>4) {sal}%.",
  "Деградированные земли — {deg}% (медиана районов {med}%); засоление (ECe>4) — {sal}%.",
  "Degraded land {deg}% (district median {med}%); salinity (ECe>4) {sal}%."],
b_air_claim: ["Havo ifloslanişi (PM2.5): {level}", "Ҳаво ифлосланиши (PM2.5): {level}",
  "Hawa pataslanıwı (PM2.5): {level}", "Загрязнение воздуха (PM2.5): {level}",
  "Air pollution (PM2.5): {level}"],
b_air_ev: ["Yillik örtaça PM2.5 {pm} µg/m³ ({year}; tumanlar medianasi {med}); hozirgi surat alohida körsatiladi, birlaştirilmaydi.",
  "Йиллик ўртача PM2.5 {pm} мкг/м³ ({year}; туманлар медианаси {med}); ҳозирги сурат алоҳида кўрсатилади, бирлаштирилмайди.",
  "Jıllıq ortasha PM2.5 {pm} µg/m³ ({year}; rayonlar medianası {med}); házirgi súwret bólek kórsetiledi, birlestirilmeydi.",
  "Среднегодовой PM2.5 — {pm} мкг/м³ ({year}; медиана районов {med}); текущий снимок показан отдельно и не сшивается с рядом.",
  "Annual mean PM2.5 {pm} µg/m³ ({year}; district median {med}); the current snapshot is shown separately, never spliced."],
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
water_intro: ["Yoğin normasi {precip} mm/yil, buğlaniş (ET₀) {et0} mm/yil (ERA5 nuqta, 1991–2020): iqlimiy defitsit {deficit} mm/yil. Suv stressi modellaştirilgan havza qiymati — tumanda ölçanmagan.",
  "Ёғин нормаси {precip} мм/йил, буғланиш (ET₀) {et0} мм/йил (ERA5 нуқта, 1991–2020): иқлимий дефицит {deficit} мм/йил. Сув стресси моделлаштирилган ҳавза қиймати — туманда ўлчанмаган.",
  "Jawın norması {precip} mm/jıl, puwlanıw (ET₀) {et0} mm/jıl (ERA5 noqat, 1991–2020): klimatlıq deficit {deficit} mm/jıl. Suw stressi modellestirilgen basseyn mánisi — rayonda ólshenbegen.",
  "Норма осадков {precip} мм/год, испаряемость (ET₀) {et0} мм/год (точка ERA5, 1991–2020): климатический дефицит {deficit} мм/год. Водный стресс — модельный бассейн, в районе не измерялся.",
  "Precipitation normal {precip} mm/year against reference evapotranspiration (ET₀) {et0} mm/year (ERA5 point, 1991–2020): climatic deficit {deficit} mm/year. Water stress is a modelled basin value, not measured in the district."],
land_intro: ["Yer qoplami va tuproq holati birga öqiladi: degradatsiya {deg}%, şörlaniş {sal}%, organik uglerod {soc} t/ga.",
  "Ер қоплами ва тупроқ ҳолати бирга ўқилади: деградация {deg}%, шўрланиш {sal}%, органик углерод {soc} т/га.",
  "Jer qaplamı hám topıraq jaǵdayı birge oqıladı: degradaciya {deg}%, duzlanıw {sal}%, organikalıq uglerod {soc} t/ga.",
  "Покров и почва читаются вместе: деградация {deg}%, засоление {sal}%, органический углерод {soc} т/га.",
  "Cover and soil read together: degradation {deg}%, salinity {sal}%, soil organic carbon {soc} t/ha."],
air_intro: ["Yillik PM2.5 (aholi böyiça vaznlangan) va hozirgi surati turli ölçovlar: birinçisi yillik taʼsir, ikkinçisi soatlik modellaştirilgan nuqta. Ular bir qatorga birlaştirilmaydi.",
  "Йиллик PM2.5 (аҳоли бўйича вазнланган) ва ҳозирги сурати турли ўлчовлар: биринчиси йиллик таъсир, иккинчиси соатлик моделлаштирилган нуқта. Улар бир қаторга бирлаштирилмайди.",
  "Jıllıq PM2.5 (xalıq boyınsha salmaqlanǵan) hám házirgi súwreti túrli ólshewler: birinshisi jıllıq tásir, ekinshisi saatlıq modellestirilgen noqat. Olar bir qatarǵa birlestirilmeydi.",
  "Годовой PM2.5 (взвешенный по населению) и текущий снимок — разные измерения: первое — годовая экспозиция, второе — часовая модельная точка. В один ряд они не сшиваются.",
  "Annual PM2.5 (population-weighted) and the current snapshot measure different things: yearly exposure versus an hourly modelled point. They are never spliced into one series."],
pm_annual: ["Yillik PM2.5", "Йиллик PM2.5", "Jıllıq PM2.5",
  "Годовой PM2.5", "Annual PM2.5"],
pm_now: ["Hozirgi surati (alohida)", "Ҳозирги сурати (алоҳида)",
  "Házirgi súwreti (bólek)", "Текущий снимок (отдельно)",
  "Current snapshot (separate)"],
pm_now_note: ["Soatlik modellaştirilgan nuqta qiymati , {when} holatiga. Yillik qator bilan taqqoslanmaydi va unga qöşilmaydi.",
  "Соатлик моделлаштирилган нуқта қиймати , {when} ҳолатига. Йиллик қатор билан таққосланмайди ва унга қўшилмайди.",
  "Saatlıq modellestirilgen noqat mánisi , {when} jaǵdayına. Jıllıq qatar menen salıstırılmaydı hám oǵan qosılmaydı.",
  "Часовая модельная точка  на {when}. С годовым рядом не сравнивается и к нему не присоединяется.",
  "Hourly modelled point value  as of {when}. Not comparable with, and never appended to, the annual series."],
pm_now_fail: ["Hozirgi surat hozir yuklanmadi; yillik qiymat yuqorida qoladi.",
  "Ҳозирги сурат ҳозир юкланмади; йиллик қиймат юқорида қолади.",
  "Házirgi súwret házir júklenbedi; jıllıq mánis joqarıda qaladı.",
  "Текущий снимок сейчас не загрузился; годовое значение выше остаётся.",
  "The current snapshot did not load just now; the annual value above stands."],
dust_now: ["çang (hozir)", "чанг (ҳозир)", "shań (házir)",
  "пыль (сейчас)", "dust (now)"],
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
exposure_label: ["taʼsir (belgilangan)", "таъсир (белгиланган)",
  "tásir (belgilengen)", "подверженность (обозначено)",
  "exposure (labelled)"],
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
gap2: ["Stansiya havo sifati ölçovlari yöq — Modellaştirilgan nuqtalar işlatiladi.",
  "Станция ҳаво сифати ўлчовлари йўқ — Моделлаштирилган нуқталар ишлатилади.",
  "Stanciya hawa sapası ólshewleri joq — Modellestirilgen noqatlar isletiledi.",
  "Станционных измерений качества воздуха нет — используются модельные точки.",
  "No station air-quality readings — modelled points are used."],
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
m_pm: ["PM2.5: sönggi yillik taʼsir va hozirgi surat alohida, sanasi bilan körsatiladi; heç qaçan birlaştirilmaydi va bitta grafik qatoriga qöşilmaydi.",
  "PM2.5: сўнгги йиллик таъсир ва ҳозирги сурат алоҳида, санаси билан кўрсатилади; ҳеч қачон бирлаштирилмайди ва битта график қаторига қўшилмайди.",
  "PM2.5: sońǵı jıllıq tásir hám házirgi súwret bólek, sánesi menen kórsetiledi; hesh qashan birlestirilmeydi hám bir grafik qatarına qosılmaydı.",
  "PM2.5: последняя годовая экспозиция и текущий снимок показаны отдельно, с датой; никогда не сшиваются и не попадают в один ряд графика.",
  "PM2.5: the latest annual exposure and the current snapshot are shown separately and dated; never spliced and never in the same chart series."],
m_missing: ["Yöq qiymat yöq deb qoladi — nol bilan almaştirilmaydi. Sönggi qiymat hisobot sanasidan oldingi eng yangi qiymat, haqiqiy yili bilan.",
  "Йўқ қиймат йўқ деб қолади — нол билан алмаштирилмайди. Сўнгги қиймат ҳисобот санасидан олдинги энг янги қиймат, ҳақиқий йили билан.",
  "Joq mánis joq dep qaladı — nol menen almastırılmaydı. Sońǵı mánis esabat sánesinen aldınǵı eń jańa mánis, haqıyqıy jılı menen.",
  "Отсутствующее значение остаётся отсутствующим и не заменяется нулём. Последнее значение — самое новое до даты отчёта, с его фактическим годом.",
  "Missing stays missing, never replaced by zero. The latest value is the newest at or before the report date, labelled with its actual year."],
m_bounds: ["Çegaralar tadqiqot uçun tuzilgan va rasmiy emas. Qoraqalpoqça nomi tasdiqlanmagan joylar özbek lotin yozuvida berilgan. Qoraqalpoqça matn ona tili mutaxassisi tekşiruvini kutmoqda.",
 "Чегаралар тадқиқот учун тузилган ва расмий эмас. Қорақалпоқча номи тасдиқланмаган жойлар ўзбек лотин ёзувида берилган. Қорақалпоқча матн она тили мутахассиси текширувини кутмоқда.",
 "Shegaralar izertlew ushın sızılǵan, rásmiy emes. Qaraqalpaqsha atı tastıyıqlanbaǵan jerlerdiń atları ózbek tilinde latın jazıwında berilgen. Qaraqalpaqsha tekstti ana tilinde sóyleytuǵın qánige ele teksermegen.",
 "Границы построены для исследования и не являются официальными. Там, где нет подтверждённого каракалпакского названия, используется узбекская латиница. Текст на каракалпакском ещё не проверен носителем языка.",
 "Boundaries are for research and have no official status. Names without a verified Karakalpak form use Uzbek Latin. Karakalpak text awaits native review."],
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
chart_landcover: ["Ekologik yer qoplami sinflari, 2025 (%, 100% ga yiğilmaydi)", "Экологик ер қоплами синфлари, 2025 (%, 100% га йиғилмайди)",
  "Ekologiyalıq jer qaplamı klassları, 2025 (%, 100% ǵa jıynalmaydı)", "Экологические классы покрова, 2025 (%, не суммируются в 100%)",
  "Ecological land-cover classes, 2025 (%, do not sum to 100%)"],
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
baseline: ["bazaviy", "базавий", "bazalıq", "базовый", "baseline"],
selected: ["tanlangan", "танланган", "saylanǵan", "выбрано", "selected"],
tuman_link: ["Oçiq Tumanda köriş (ijtimoiy-iqtisodiy körsatkiçlar şuyerda)",
  "Очиқ Туманда кўриш (ижтимоий-иқтисодий кўрсаткичлар шу ерда)",
  "Ashıq Rayonda kóriw (sociallıq-ekonomikalıq kórsetkishler usı jerde)",
  "Смотреть на Ochiq Tuman (социально-экономические показатели там)",
  "See it on Ochiq Tuman (socio-economic indicators live there)"],
loading: ["Hisobot tayyorlanmoqda…", "Ҳисобот тайёрланмоқда…",
  "Esabat tayarlanbaqta…", "Отчёт готовится…", "Preparing the report…"],
levels_title: ["Bu yerda tuman darajasidagi dalil qaysi?", "Бу ерда туман даражасидаги далил қайси?", "Bul jerde rayon dárejesindegi dálil qaysı?", "Что здесь является доказательством уровня района?", "What is district-level here?"],
levels_intro: ["Tuman kattaroq tizimlar içida joylaşgan: hudud, havza, ekohudud, havo havzasi va xavf hududi. Har bir raqam şu uç darajadan biriga kiradi va har joyda belgilanadi. 2- va 3-daraja qiymati heç qaçan tuman ölçovi sifatida berilmaydi va tumanga taqsimlanmaydi.", "Туман каттароқ тизимлар ичида жойлашган: ҳудуд, ҳавза, экоҳудуд, ҳаво ҳавзаси ва хавф ҳудуди. Ҳар бир рақам шу уч даражадан бирига киради ва ҳар жойда белгиланади. 2- ва 3-даража қиймати ҳеч қачон туман ўлчови сифатида берилмайди ва туманга тақсимланмайди.", "Rayon úlkenirek sistemalar ishinde jaylasqan: aymaq, basseyn, ekoaymaq, hawa basseyni hám qáwip aymaǵı. Hár bir san usı úsh dárejeden birine kiredi hám hár jerde belgilendi. 2- hám 3-dáreje mánisi hesh qashan rayon ólshewi sıpatında berilmeydi hám rayonǵa bólistirilmeydi.", "Район находится внутри больших систем: региона, бассейна, экорегиона, воздушного бассейна и зоны опасностей. Каждая цифра относится к одному из трёх уровней и обозначена везде. Значение уровня 2 или 3 никогда не подаётся как измерение района и не распределяется на район.", "A district sits inside larger systems: region, basin, ecoregion, airshed and hazard zone. Every figure belongs to one of three levels and is labelled wherever it appears. A level 2 or 3 value is never presented as a district measurement and is never allocated to the district."],
level1: ["1-daraja · Tuman dalili", "1-даража · Туман далили", "1-dáreje · Rayon dálili", "Уровень 1 · Доказательство района", "Level 1 · District evidence"],
level2: ["2-daraja · Qamrab oluvçi tizim", "2-даража · Қамраб олувчи тизим", "2-dáreje · Qamtıwshı sistema", "Уровень 2 · Вмещающая система", "Level 2 · Containing system"],
level3: ["3-daraja · Milliy kontekst", "3-даража · Миллий контекст", "3-dáreje · Milliy kontekst", "Уровень 3 · Национальный контекст", "Level 3 · National context"],
level1_desc: ["Şu tumanning öz qiymati: ölçangan, setkadan yiğilgan, obyekt poligoni yoki vakillik nuqtasi.", "Шу туманнинг ўз қиймати: ўлчанган, сеткадан йиғилган, объект полигони ёки вакиллик нуқтаси.", "Usı rayonnıń óz mánisi: ólshengen, setkadan jıynalǵan, obyekt poligonı yaki wákillik noqatı.", "Собственное значение этого района: измеренное, агрегированное по сетке, по полигонам объектов или репрезентативной точке.", "This district's own value: measured, aggregated from a grid, by feature polygons, or a representative point."],
level2_desc: ["Tumanni qamrab olgan hudud, havza, ekohudud yoki nomlangan joy qiymati — tuman qiymati emas.", "Туманни қамраб олган ҳудуд, ҳавза, экоҳудуд ёки номланган жой қиймати — туман қиймати эмас.", "Rayondı qamtıǵan aymaq, basseyn, ekoaymaq yaki atalǵan orın mánisi — rayon mánisi emes.", "Значение региона, бассейна, экорегиона или названного места, вмещающего район, — не значение района.", "The value of the region, basin, ecoregion or named place containing the district — not a district value."],
level3_desc: ["Butun mamlakat yoki Orol oynasi qiymati — faqat kontekst.", "Бутун мамлакат ёки Орол ойнаси қиймати — фақат контекст.", "Pútkil mámleket yaki Aral aynası mánisi — tek kontekst.", "Значение всей страны или окна Арала — только контекст.", "A whole-country or Aral-window value — context only."],
coverage_line: ["{present}/{total} qiymat bor · {missing} yöq (nol emas)", "{present}/{total} қиймат бор · {missing} йўқ (нол эмас)", "{present}/{total} mánis bar · {missing} joq (nol emes)", "{present}/{total} со значением · {missing} отсутствует (не ноль)", "{present}/{total} with a value · {missing} missing (never zero)"],
nesting_line: ["{district} — {region} içida; ustun ekohudud: {eco}. Qöşnilar va umumiy tizimlar quyida alohida körsatiladi.", "{district} — {region} ичида; устун экоҳудуд: {eco}. Қўшнилар ва умумий тизимлар қуйида алоҳида кўрсатилади.", "{district} — {region} ishinde; ústın ekoaymaq: {eco}. Qońsılar hám ulıwma sistemalar tómende bólek kórsetiledi.", "{district} — внутри: {region}; доминирующий экорегион: {eco}. Соседи и общие системы показаны ниже отдельно.", "{district} sits inside {region}; dominant ecoregion: {eco}. Neighbours and shared systems are shown separately below."],
nesting_region: ["Hudud hisoboti: 1-daraja qatorlari hudud tumanlari medianasi; daraja belgilari özgarmaydi.", "Ҳудуд ҳисоботи: 1-даража қаторлари ҳудуд туманлари медианаси; даража белгилари ўзгармайди.", "Aymaq esabatı: 1-dáreje qatarları aymaq rayonları medianası; dáreje belgileri ózgermeydi.", "Отчёт региона: строки уровня 1 — медиана районов региона; обозначения уровней не меняются.", "Region report: level 1 rows are the median of the region's districts; the level labels do not change."],
chip1: ["1 · tuman", "1 · туман", "1 · rayon", "1 · район", "1 · district"],
chip2: ["2 · qamrab oluvçi", "2 · қамраб олувчи", "2 · qamtıwshı", "2 · вмещающая", "2 · containing"],
chip3: ["3 · milliy", "3 · миллий", "3 · milliy", "3 · национальный", "3 · national"],
context_theme: ["Aholi, maydon va harorat konteksti", "Аҳоли, майдон ва ҳарорат контексти", "Xalıq, maydan hám temperatura konteksti", "Контекст: население, площадь, температура", "Population, area and temperature context"],
context_intro: ["Faqat şu uç kontekst turi: aholi, maydon va harorat. Ijtimoiy-iqtisodiy körsatkiçlar Oçiq Tumanda.", "Фақат шу уч контекст тури: аҳоли, майдон ва ҳарорат. Ижтимоий-иқтисодий кўрсаткичлар Очиқ Туманда.", "Tek usı úsh kontekst túri: xalıq, maydan hám temperatura. Sociallıq-ekonomikalıq kórsetkishler Ashıq Rayonda.", "Только три вида контекста: население, площадь и температура. Социально-экономические показатели — на Ochiq Tuman.", "Only these three context kinds: population, area and temperature. Socio-economic indicators live on Ochiq Tuman."],
climate_intro2: ["Bazalar aralaşmaydi: Köppen-Geiger 1991–2020 va 2041–2070 (SSP2-4.5), yoğin prognozlari 2041–2060 (1995–2014 ga nisbatan). SSP1-2.6 körsatilmaydi — oçiq ansambl yöq.", "Базалар аралашмайди: Köppen-Geiger 1991–2020 ва 2041–2070 (SSP2-4.5), ёғин прогнозлари 2041–2060 (1995–2014 га нисбатан). SSP1-2.6 кўрсатилмайди — очиқ ансамбль йўқ.", "Bazalar aralaspaydı: Köppen-Geiger 1991–2020 hám 2041–2070 (SSP2-4.5), jawın boljawları 2041–2060 (1995–2014 ke salıstırǵanda). SSP1-2.6 kórsetilmeydi — ashıq ansambl joq.", "Базы не смешиваются: Köppen-Geiger 1991–2020 и 2041–2070 (SSP2-4.5), прогнозы осадков 2041–2060 к 1995–2014. SSP1-2.6 не показан — открытого ансамбля нет.", "Baselines are not mixed: Köppen-Geiger 1991–2020 and 2041–2070 (SSP2-4.5), precipitation projections 2041–2060 against 1995–2014. SSP1-2.6 is not shown — no open ensemble is held."],
region_median_label: ["hudud tumanlari medianasi", "ҳудуд туманлари медианаси", "aymaq rayonları medianası", "медиана районов региона", "median of the region's districts"],
neighbours_median: ["qöşnilar medianasi (n={n})", "қўшнилар медианаси (n={n})", "qońsılar medianası (n={n})", "медиана соседей (n={n})", "neighbours' median (n={n})"],
trend_label: ["özgariş {from}→{to}: {delta}", "ўзгариш {from}→{to}: {delta}", "ózgeris {from}→{to}: {delta}", "изменение {from}→{to}: {delta}", "change {from}→{to}: {delta}"],
missing_value: ["qiymat yöq — nol deb öqilmaydi", "қиймат йўқ — нол деб ўқилмайди", "mánis joq — nol dep oqılmaydı", "значения нет — не читается как ноль", "no value — never read as zero"],
country_name: ["Özbekiston", "Ўзбекистон", "Ózbekstan", "Узбекистан", "Uzbekistan"],
basin_label: ["modellaştirilgan havza (qamrab oluvçi)", "моделлаштирилган ҳавза (қамраб олувчи)", "modellestirilgen basseyn (qamtıwshı)", "модельный бассейн (вмещающая система)", "modelled basin (containing system)"],
aral_window_label: ["Orol + Amudaryo deltasi oynasi", "Орол + Амударё дельтаси ойнаси", "Aral + Ámiwdárya deltası aynası", "Окно Арал + дельта Амударьи", "Aral + Amu Darya delta window"],
cross_title: ["Çegara oşa kontekst", "Чегара оша контекст", "Shegara asa kontekst", "Трансграничный контекст", "Cross-boundary context"],
cross_intro: ["Qöşni tumanlar va umumiy ekohudud taqqoslaş uçun beriladi; bu sababiy xulosa emas va bir tumanning qiymati boşqasiga köçirilmaydi.", "Қўшни туманлар ва умумий экоҳудуд таққослаш учун берилади; бу сабабий хулоса эмас ва бир туманнинг қиймати бошқасига кўчирилмайди.", "Qońsı rayonlar hám ulıwma ekoaymaq salıstırıw ushın beriledi; bul sebep juwmaǵı emes hám bir rayonnıń mánisi basqasına kóshirilmeydi.", "Соседние районы и общий экорегион даны для сравнения; это не причинный вывод, и значение одного района не переносится на другой.", "Neighbouring districts and the shared ecoregion are given for comparison; this is not a causal finding, and no district's value is carried onto another."],
neighbours_label: ["Qöşni tumanlar", "Қўшни туманлар", "Qońsı rayonlar", "Соседние районы", "Neighbouring districts"],
shared_eco: ["{n} qöşnidan {k} tasida ayni ustun ekohudud: {eco}.", "{n} қўшнидан {k} тасида айни устун экоҳудуд: {eco}.", "{n} qońsıdan {k} tasında sol ústın ekoaymaq: {eco}.", "У {k} из {n} соседей тот же доминирующий экорегион: {eco}.", "{k} of {n} neighbours share the same dominant ecoregion: {eco}."],
cross_basin: ["Suv stressi va suv toşqini xavfi ballari modellaştirilgan havza qiymatlari (2-daraja): qöşnilar bilan umumiy bölisi mumkin, tumanda ölçanmagan.", "Сув стресси ва сув тошқини хавфи баллари моделлаштирилган ҳавза қийматлари (2-даража): қўшнилар билан умумий бўлиши мумкин, туманда ўлчанмаган.", "Suw stressi hám suw tasqını qáwpi balları modellestirilgen basseyn mánisleri (2-dáreje): qońsılar menen ulıwma bolıwı múmkin, rayonda ólshenbegen.", "Баллы водного стресса и риска наводнений — модельный бассейн (уровень 2): могут быть общими с соседями и в районе не измерялись.", "Water-stress and flood-risk scores are modelled basin values (level 2): they may be shared with neighbours and were not measured in the district."],
unep_title: ["UNEP atlasi: hududiy kontekst", "UNEP атласи: ҳудудий контекст", "UNEP atlası: aymaqlıq kontekst", "Атлас UNEP: региональный контекст", "UNEP atlas: regional context"],
unep_intro: ["Quyidagi qatorlar UNEP atlasining (2025) hudud, havza, mamlakat yoki nomlangan joy jadvallaridan: faqat şu tumanning hududi bilan aniq mos kelganda qiymat körsatiladi, 2- yoki 3-daraja deb belgilanadi va tuman qiymatiga aylantirilmaydi. Töliq jadval havola orqalı oçiladi.", "Қуйидаги қаторлар UNEP атласининг (2025) ҳудуд, ҳавза, мамлакат ёки номланган жой жадвалларидан: фақат шу туманнинг ҳудуди билан аниқ мос келганда қиймат кўрсатилади, 2- ёки 3-даража деб белгиланади ва туман қийматига айлантирилмайди. Тўлиқ жадвал ҳавола орқали очилади.", "Tómendegi qatarlar UNEP atlasınıń (2025) aymaq, basseyn, mámleket yaki atalǵan orın kestelerinen: tek usı rayonnıń aymaǵı menen anıq sáykes kelgende mánis kórsetiledi, 2- yaki 3-dáreje dep belgilendi hám rayon mánisine aylandırılmaydı. Toliq keste silteme arqalı ashıladı.", "Строки ниже — из таблиц атласа UNEP (2025) по регионам, бассейнам, стране и названным местам: значение показано только при точном совпадении с регионом этого района, помечено как уровень 2 или 3 и не превращается в значение района. Полная таблица открывается по ссылке.", "The rows below come from the UNEP atlas (2025) tables by region, basin, country and named place: a value is shown only where it matches this district's region exactly, labelled level 2 or 3, and never turned into a district value. The full table opens from the link."],
unep_ack: ["Manba: UNEP (2025), Atlas of Environmental Change — Republic of Uzbekistan. Taʼlim va notijorat maqsadida manba körsatilib qayta eʼlon qilingan; bu UNEP naşri emas.", "Манба: UNEP (2025), Atlas of Environmental Change — Republic of Uzbekistan. Таълим ва нотижорат мақсадида манба кўрсатилиб қайта эълон қилинган; бу UNEP нашри эмас.", "Derek: UNEP (2025), Atlas of Environmental Change — Republic of Uzbekistan. Bilim hám kommerciyalıq emes maqsette derek kórsetilip qayta járiyalanǵan; bul UNEP basılımı emes.", "Источник: UNEP (2025), Atlas of Environmental Change — Republic of Uzbekistan. Воспроизведено с указанием источника в образовательных и некоммерческих целях; это не публикация UNEP.", "Source: UNEP (2025), Atlas of Environmental Change — Republic of Uzbekistan. Reproduced with acknowledgement for educational and non-commercial purposes; this is not a UNEP publication."],
unep_open: ["Jadvalni oçiş", "Жадвални очиш", "Kesteni ashıw", "Открыть таблицу", "Open the table"],
unep_table: ["UNEP {n}-jadval", "UNEP {n}-жадвал", "UNEP {n}-keste", "UNEP, таблица {n}", "UNEP Table {n}"],
unep_no_region: ["Bu hudud uçun aniq mos qator yöq — boşqa hudud qiymati qöyilmaydi.", "Бу ҳудуд учун аниқ мос қатор йўқ — бошқа ҳудуд қиймати қўйилмайди.", "Bul aymaq ushın anıq sáykes qatar joq — basqa aymaq mánisi qoyılmaydı.", "Точной строки для этого региона нет — значение другого региона не подставляется.", "No exact row for this region — another region's value is not substituted."],
unep_region_geo: ["hudud: {region}", "ҳудуд: {region}", "aymaq: {region}", "регион: {region}", "region: {region}"],
unep_saline: ["şörlanmagan {a}%, kuçsiz {b}%, örta {c}%, kuçli {d}% (suğoriladigan yer uluşi)", "шўрланмаган {a}%, кучсиз {b}%, ўрта {c}%, кучли {d}% (суғориладиган ер улуши)", "duzlanbaǵan {a}%, kúshsiz {b}%, orta {c}%, kúshli {d}% (suwǵarılatuǵın jer úlesi)", "незасолённые {a}%, слабо {b}%, средне {c}%, сильно {d}% (доля орошаемых земель)", "non-saline {a}%, weak {b}%, medium {c}%, strong {d}% (share of irrigated land)"],
unep_degrade: ["kuçsiz {a}%, örta {b}%, kuçli {c}% degradatsiya", "кучсиз {a}%, ўрта {b}%, кучли {c}% деградация", "kúshsiz {a}%, orta {b}%, kúshli {c}% degradaciya", "слабая {a}%, средняя {b}%, сильная {c}% деградация", "weak {a}%, medium {b}%, strong {c}% degradation"],
unep_evi_range: ["EVI trendi sinflar böyiça {a} dan {b} gaça /yil", "EVI тренди синфлар бўйича {a} дан {b} гача /йил", "EVI trendi klasslar boyınsha {a} dan {b} ǵa shekem /jıl", "Тренд EVI по классам от {a} до {b} /год", "EVI trend across classes from {a} to {b} /year"],
unep_forest_share: ["yopiq örmon uluşi: 2000-yilda {a}%, 2010-yilda {b}%", "ёпиқ ўрмон улуши: 2000-йилда {a}%, 2010-йилда {b}%", "jabıq orman úlesi: 2000-jılda {a}%, 2010-jılda {b}%", "доля сомкнутого леса: {a}% в 2000 году, {b}% в 2010 году", "closed-forest share: {a}% in 2000, {b}% in 2010"],
unep_pasture_field: ["degradatsiyalangan yaylov {a}%, mahsuldorlik pasayişi {b}%", "деградацияланган яйлов {a}%, маҳсулдорлик пасайиши {b}%", "degradaciyalanǵan jaylaw {a}%, ónimdarlıq tómenlewi {b}%", "деградированные пастбища {a}%, снижение продуктивности {b}%", "degraded pasture {a}%, productivity decline {b}%"],
unep_protected: ["hududda guruhlangan {n} nomlangan muhofaza hududi; EVI ösişi {a} dan {b} gaça /10 yil", "ҳудудда гуруҳланган {n} номланган муҳофаза ҳудуди; EVI ўсиши {a} дан {b} гача /10 йил", "aymaqta toparlanǵan {n} atalǵan qorǵaw aymaǵı; EVI ósiwi {a} dan {b} ǵa shekem /10 jıl", "{n} названных охраняемых территорий, сгруппированных в регионе; рост EVI от {a} до {b} /10 лет", "{n} named protected areas grouped in the region; EVI growth from {a} to {b} per 10 years"],
unep_runoff: ["Özbekistonda şakllanadigan oqim: Amudaryo {a}, Sirdaryo {b}, jami {c} km³/yil", "Ўзбекистонда шаклланадиган оқим: Амударё {a}, Сирдарё {b}, жами {c} км³/йил", "Ózbekstanda qáliplesetuǵın aǵıs: Ámiwdárya {a}, Sirdárya {b}, jámi {c} km³/jıl", "Сток, формирующийся в Узбекистане: Амударья {a}, Сырдарья {b}, всего {c} км³/год", "Runoff formed in Uzbekistan: Amu Darya {a}, Syr Darya {b}, total {c} km³/year"],
unep_climate_nat: ["yoğin trendi 1990–2023: {a} mm/yil; suv defitsiti trendi: {b} mm/yil; qor qalinligi trendi: {c} mm/yil (milliy örtaça)", "ёғин тренди 1990–2023: {a} мм/йил; сув дефицити тренди: {b} мм/йил; қор қалинлиги тренди: {c} мм/йил (миллий ўртача)", "jawın trendi 1990–2023: {a} mm/jıl; suw deficiti trendi: {b} mm/jıl; qar qalıńlıǵı trendi: {c} mm/jıl (milliy ortasha)", "тренд осадков 1990–2023: {a} мм/год; тренд водного дефицита: {b} мм/год; тренд толщины снега: {c} мм/год (среднее по стране)", "precipitation trend 1990–2023: {a} mm/year; water-deficit trend: {b} mm/year; snow-depth trend: {c} mm/year (national mean)"],
unep_seismic: ["{city}: 7 ball — {a} yil, 8 ball — {b} yil takrorlaniş davri (şahar konteksti, tuman emas)", "{city}: 7 балл — {a} йил, 8 балл — {b} йил такрорланиш даври (шаҳар контексти, туман эмас)", "{city}: 7 ball — {a} jıl, 8 ball — {b} jıl tákirarlanıw dáwiri (qala konteksti, rayon emes)", "{city}: 7 баллов — {a} лет, 8 баллов — {b} лет периода повторяемости (контекст города, не района)", "{city}: intensity 7 — {a} years, intensity 8 — {b} years recurrence (city context, not a district)"],
t09: ["Tuproq şörlanişi (suğoriladigan yer)", "Тупроқ шўрланиши (суғориладиган ер)", "Topıraq duzlanıwı (suwǵarılatuǵın jer)", "Засоление почв (орошаемые земли)", "Soil salinity (irrigated land)"],
t10: ["Yer qoplami sinflari EVI trendi", "Ер қоплами синфлари EVI тренди", "Jer qaplamı klassları EVI trendi", "Тренд EVI по классам покрова", "EVI trend by land-cover class"],
t1112: ["Ekin yerlari degradatsiyasi", "Экин ерлари деградацияси", "Egin jerleri degradaciyası", "Деградация пахотных земель", "Cropland degradation"],
t1314: ["Yaylov degradatsiyasi", "Яйлов деградацияси", "Jaylaw degradaciyası", "Деградация пастбищ", "Pasture degradation"],
t15: ["Yaylov degradatsiyasi (dala bahosi)", "Яйлов деградацияси (дала баҳоси)", "Jaylaw degradaciyası (dala bahası)", "Деградация пастбищ (полевая оценка)", "Pasture degradation (field assessment)"],
t17: ["Yopiq örmon maydoni", "Ёпиқ ўрмон майдони", "Jabıq orman maydanı", "Площадь сомкнутого леса", "Closed-forest area"],
t18: ["Örmon va butazor degradatsiyasi", "Ўрмон ва бутазор деградацияси", "Orman hám puta degradaciyası", "Деградация леса и кустарников", "Forest and shrubland degradation"],
t20: ["Muhofaza hududlari EVI trendi", "Муҳофаза ҳудудлари EVI тренди", "Qorǵaw aymaqları EVI trendi", "Тренд EVI охраняемых территорий", "Protected-area EVI trend"],
t02: ["Iqlim trendleri", "Иқлим трендлари", "Klimat trendleri", "Климатические тренды", "Climate trends"],
t06: ["Orol havzasida oqim şakllanişi", "Орол ҳавзасида оқим шаклланиши", "Aral basseyninde aǵıs qáliplesiwi", "Формирование стока в бассейне Арала", "Runoff formation in the Aral basin"],
t16: ["Yaylov ösimlik turlari EVI trendi (milliy)", "Яйлов ўсимлик турлари EVI тренди (миллий)", "Jaylaw ósimlik túrleri EVI trendi (milliy)", "Тренд EVI типов пастбищной растительности (национальный)", "Pasture vegetation-type EVI trend (national)"],
t19: ["Örmon turlari EVI trendi (milliy)", "Ўрмон турлари EVI тренди (миллий)", "Orman túrleri EVI trendi (milliy)", "Тренд EVI типов леса (национальный)", "Forest-type EVI trend (national)"],
t21: ["Seysmik intensivlik (şaharlar)", "Сейсмик интенсивлик (шаҳарлар)", "Seysmikalıq intensivlik (qalalar)", "Сейсмическая интенсивность (города)", "Seismic intensity (cities)"],
assets_title: ["Kuçli tomonlar", "Кучли томонлар", "Kúshli tárepler", "Сильные стороны", "Assets"],
assets_intro: ["Eng yuqori persentilli ijobiy ekologik körsatkiçlar; reyting hukm emas.", "Энг юқори персентилли ижобий экологик кўрсаткичлар; рейтинг ҳукм эмас.", "Eń joqarı percentilli unamlı ekologiyalıq kórsetkishler; reyting húkim emes.", "Положительные экологические показатели с самыми высокими перцентилями; рейтинг — не приговор.", "The highest-percentile positive ecological indicators; a ranking is not a verdict."],
strongest_concern: ["Eng kuçli signal: {name}", "Энг кучли сигнал: {name}", "Eń kúshli signal: {name}", "Самый сильный сигнал: {name}", "Strongest signal: {name}"],
strongest_asset: ["Eng kuçli ijobiy signal: {name}", "Энг кучли ижобий сигнал: {name}", "Eń kúshli unamlı signal: {name}", "Самый сильный положительный сигнал: {name}", "Strongest positive signal: {name}"],
signal_ev: ["{value} {unit} ({pct}; {when}).", "{value} {unit} ({pct}; {when}).", "{value} {unit} ({pct}; {when}).", "{value} {unit} ({pct}; {when}).", "{value} {unit} ({pct}; {when})."],
gaps_dynamic: ["Şu hisobotda qiymati yöq qatorlar: {list}.", "Шу ҳисоботда қиймати йўқ қаторлар: {list}.", "Usı esabatta mánisi joq qatarlar: {list}.", "Строки без значения в этом отчёте: {list}.", "Rows with no value in this report: {list}."],
gaps_none: ["Barça qatorlarda qiymat bor; quyidagi umumiy böşliqlar saqlanadi.", "Барча қаторларда қиймат бор; қуйидаги умумий бўшлиқлар сақланади.", "Barlıq qatarlarda mánis bar; tómendegi ulıwma boslıqlar saqlanadı.", "Во всех строках есть значение; общие пробелы ниже сохраняются.", "Every row has a value; the general gaps below still stand."],
m_levels: ["Uç dalil darajasi: 1 — tumanning öz qiymati; 2 — qamrab oluvçi hudud/havza/ekohudud/nomlangan joy; 3 — milliy kontekst. 2- va 3-daraja heç qaçan tuman ölçovi deb berilmaydi va taqsimlanmaydi.", "Уч далил даражаси: 1 — туманнинг ўз қиймати; 2 — қамраб олувчи ҳудуд/ҳавза/экоҳудуд/номланган жой; 3 — миллий контекст. 2- ва 3-даража ҳеч қачон туман ўлчови деб берилмайди ва тақсимланмайди.", "Úsh dálil dárejesi: 1 — rayonnıń óz mánisi; 2 — qamtıwshı aymaq/basseyn/ekoaymaq/atalǵan orın; 3 — milliy kontekst. 2- hám 3-dáreje hesh qashan rayon ólshewi dep berilmeydi hám bólistirilmeydi.", "Три уровня доказательств: 1 — собственное значение района; 2 — вмещающий регион/бассейн/экорегион/названное место; 3 — национальный контекст. Уровни 2 и 3 никогда не подаются как измерение района и не распределяются.", "Three evidence levels: 1 — the district's own value; 2 — the containing region/basin/ecoregion/named place; 3 — national context. Levels 2 and 3 are never presented as a district measurement and never allocated."],
m_unep: ["UNEP qatorlari faqat hudud aniq mos kelganda qiymat bilan beriladi; aks holda böşliq aytiladi. Töliq jadvallar UNEP sahifasida.", "UNEP қаторлари фақат ҳудуд аниқ мос келганда қиймат билан берилади; акс ҳолда бўшлиқ айтилади. Тўлиқ жадваллар UNEP саҳифасида.", "UNEP qatarları tek aymaq anıq sáykes kelgende mánis penen beriledi; keri jaǵdayda boslıq aytıladı. Toliq kesteler UNEP betinde.", "Строки UNEP даны со значением только при точном совпадении региона; иначе пробел назван. Полные таблицы — на странице UNEP.", "UNEP rows carry a value only on an exact region match; otherwise the gap is stated. Full tables are on the UNEP page."],
m_trend: ["Özgariş faqat taqqoslanadigan yillar qatorida körsatiladi (birinçi va sönggi qiymat, yillari bilan); prognoz va normalar trend emas.", "Ўзгариш фақат таққосланадиган йиллар қаторида кўрсатилади (биринчи ва сўнгги қиймат, йиллари билан); прогноз ва нормалар тренд эмас.", "Ózgeris tek salıstırılatuǵın jıllar qatarında kórsetiledi (birinshi hám sońǵı mánis, jılları menen); boljaw hám normalar trend emes.", "Изменение показано только для сопоставимых годовых рядов (первое и последнее значения с годами); прогнозы и нормы — не тренд.", "Change is shown only for comparable yearly series (first and latest values, with their years); projections and normals are not a trend."],
m_landdeg: ["Yer degradatsiyasi uluşi modellaştirilgan baho; rasmiy SDG 15.3.1 körsatkiçi emas.", "Ер деградацияси улуши моделлаштирилган баҳо; расмий SDG 15.3.1 кўрсаткичи эмас.", "Jer degradaciyası úlesi modellestirilgen baha; rásmiy SDG 15.3.1 kórsetkishi emes.", "Доля деградированных земель — модельная оценка; это не официальный показатель SDG 15.3.1.", "The land-degradation share is a modelled estimate; it is not the official SDG 15.3.1 indicator."],
ev_theme: ["Mavzu", "Мавзу", "Tema", "Тема", "Theme"],
ev_level: ["Dalil darajasi", "Далил даражаси", "Dálil dárejesi", "Уровень доказательства", "Evidence level"],
theme_water: ["Suv", "Сув", "Suw", "Вода", "Water"],
theme_land: ["Yer va tuproq", "Ер ва тупроқ", "Jer hám topıraq", "Земля и почвы", "Land and soils"],
theme_air: ["Havo va PM2.5", "Ҳаво ва PM2.5", "Hawa hám PM2.5", "Воздух и PM2.5", "Air and PM2.5"],
theme_hazards: ["Xavflar", "Хавфлар", "Qáwipler", "Опасности", "Hazards"],
theme_biodiversity: ["Bioxilma-xillik va örmon", "Биохилма-хиллик ва ўрмон", "Biohár túrlilik hám orman", "Биоразнообразие и лес", "Biodiversity and forest"],
theme_climate: ["Iqlim va harorat", "Иқлим ва ҳарорат", "Klimat hám temperatura", "Климат и температура", "Climate and temperature"],
theme_context: ["Kontekst", "Контекст", "Kontekst", "Контекст", "Context"],
};
const R = (k, vars = {}) => {
  let out = (S[k] || [])[LI] || (S[k] || [])[4] || k;
  for (const [name, v] of Object.entries(vars))
    out = out.replaceAll("{" + name + "}", String(v));
  return out;
};

/* ---------- curated ecological sections (scope-guarded) ----------
   Ecological indicators only. Context only: population_context,
   district_area_context and temperature. No pressure/resource or
   socio-economic indicator id may enter this table (checker). */
const SECTIONS = [
  ["water", "water_intro", [
    "baseline_water_stress", "surface_water_permanent_share",
    "surface_water_extent_share", "climatic_water_deficit",
    "era5_precipitation_normal_1991_2020_point",
    "era5_precipitation_annual_point",
    "era5_reference_evapotranspiration_et0_normal_1991_2020_point",
    "era5_reference_evapotranspiration_et0_annual_point",
    "era5_soil_moisture_0_7cm_annual_point",
    "era5_soil_moisture_7_28cm_annual_point",
    "chelsa_precipitation_january_1981_2010",
    "chelsa_precipitation_july_1981_2010",
    "lake_reservoir_area_share_hydrolakes",
    "lake_reservoir_count_hydrolakes",
    "groundwater_storage_anomaly_g3p",
    "aral_sea_remaining_water_area_kravtsova_2005",
    "aral_sea_remaining_water_area_chang_2025",
    "aral_exposed_bed_area"]],
  ["land", "land_intro", [
    "land_degradation_share_sdg1531", "soil_salinity_share_ece_gt4",
    "soc_stock_0_30cm", "vegetation_fraction_sentinel",
    "vegetation_change", "tree_cover_ge30_share_2000",
    "tree_cover_loss_share_2001_2025", "landcover_rangeland_share_esri",
    "landcover_bare_share_esri", "landcover_trees_share_esri",
    "landcover_water_share_esri",
    "landcover_flooded_vegetation_share_esri",
    "landcover_snow_ice_share_esri",
    "elevation_mean_copernicus_dem_glo90",
    "elevation_min_copernicus_dem_glo90",
    "elevation_max_copernicus_dem_glo90",
    "slope_mean_250m_copernicus_dem_glo90",
    "slope_share_ge15deg_250m_copernicus_dem_glo90"]],
  ["air", "air_intro", [
    "pm25_exposure_population_weighted", "summer_lst_population_weighted",
    "cams_dust_concentration_mean_annual_point",
    "cams_dust_days_daily_mean_gt50ug_annual_point",
    "cams_dust_days_daily_mean_gt100ug_annual_point",
    "cams_aerosol_optical_depth_mean_annual_point"]],
  ["hazards", "hazards_intro", [
    "flood_risk_score", "flood_hazard_undefended_10y_area_share",
    "flood_hazard_undefended_100y_area_share",
    "flood_hazard_undefended_500y_area_share",
    "flood_hazard_undefended_100y_depth_ge1m_area_share",
    "landslide_susceptibility_high_share",
    "cmip6_highresmip_precip_extreme_days_gt20mm_historical_1995_2014_point",
    "cmip6_highresmip_precip_extreme_days_gt20mm_2031_2050_rcp85like_point",
    "cmip6_highresmip_precip_extreme_max_dry_spell_historical_1995_2014_point",
    "cmip6_highresmip_precip_extreme_max_dry_spell_2031_2050_rcp85like_point",
    "cmip6_highresmip_precip_extreme_rx1day_historical_1995_2014_point",
    "cmip6_highresmip_precip_extreme_rx1day_2031_2050_rcp85like_point"]],
  ["biodiversity", "bio_intro", [
    "biodiversity_intactness_msa", "ecoregion_dominant_name",
    "ecoregion_dominant_share", "protected_areas", "forest_area"]],
  ["climate", "climate_intro2", [
    "koppen_geiger_dominant_class_1991_2020",
    "koppen_geiger_dominant_class_share_1991_2020",
    "koppen_geiger_dominant_class_2041_2070_ssp245",
    "koppen_geiger_dominant_class_share_2041_2070_ssp245",
    "cmip6_precipitation_annual_historical_1995_2014_nex",
    "cmip6_precipitation_annual_2041_2060_ssp245_nex",
    "cmip6_precipitation_annual_2041_2060_ssp585_nex",
    "cmip6_precipitation_change_2041_2060_vs_1995_2014_ssp245_nex",
    "cmip6_precipitation_change_2041_2060_vs_1995_2014_ssp585_nex",
    "cmip6_precipitation_change_pct_2041_2060_vs_1995_2014_ssp245_nex",
    "cmip6_precipitation_change_pct_2041_2060_vs_1995_2014_ssp585_nex"]],
  ["context", "context_intro", [
    "population_context", "district_area_context",
    "chelsa_temperature_january_1981_2010",
    "chelsa_temperature_july_1981_2010",
    "era5_air_temperature_mean_annual_point_context"]],
];
/* Evidence level by geography of the value (checker-guarded):
   1 district's own value (measured / grid / feature / point);
   2 containing system (region, modelled basin, ecoregion identity);
   3 national / Aral-window context. Levels 2-3 are never shown as
   a district measurement and never allocated to the district. */
const LEVEL2_IDS = new Set(["protected_areas", "forest_area",
  "baseline_water_stress", "flood_risk_score",
  "ecoregion_dominant_name"]);
const LEVEL3_IDS = new Set(["groundwater_storage_anomaly_g3p",
  "aral_sea_remaining_water_area_kravtsova_2005",
  "aral_sea_remaining_water_area_chang_2025", "aral_exposed_bed_area"]);
const evidenceLevel = id => LEVEL2_IDS.has(id) ? 2
  : LEVEL3_IDS.has(id) ? 3 : 1;
const THEME_OF = {};
for (const [theme, , ids] of SECTIONS)
  for (const id of ids) THEME_OF[id] = theme;
const SECTION_TITLE = {water: "theme_water", land: "theme_land",
  air: "theme_air", hazards: "theme_hazards",
  biodiversity: "theme_biodiversity", climate: "theme_climate",
  context: "context_theme"};
const HAZARDS = ["heat_waves", "dust_storms", "flood_extreme_precip",
                 "precip_agriculture", "glacier_runoff"];
const HAZARD_KEYS = {heat_waves: "hz_heat", dust_storms: "hz_dust",
  flood_extreme_precip: "hz_flood", precip_agriculture: "hz_precip",
  glacier_runoff: "hz_glacier"};

let CODE, IS_DISTRICT, REGION, TITLE, D = {}, HZ, GW, ADJ = {}, UNEP_ROWS = [];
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
  return OE.geo().features.map(f => f.properties.map_group).filter(k => k.startsWith(REGION));
}
function neighbours() {
  const group = OE.geo().features.find(f => f.properties.map_group.split("+").includes(CODE));
  return group ? ADJ[group.properties.map_group] || [] : [];
}
/* One indicator resolved for the chosen territory. District: its own
   value (Namangan combined group kept combined). Region: median of
   its districts for district series (labelled, with n and range),
   the region value for regional series, national context as-is. */
const v1Safe = (m, val) => val == null ? "—"
  : typeof val === "number" ? fmtVal(val) : OE.catLabel(m, val);
function compute(m, s) {
  const all = m.id === "population_context" ? OE.groupValues(m, s) : OE.latestAll(s);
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
  if (m.id === "aral_exposed_bed_area" && s.record) {
    val = s.record.ever_water_minus_seasonality_any_km2;
    when = OE.periodOf(m);
  }
  const numeric = typeof val === "number";
  const level = evidenceLevel(m.id);
  const numVals = codes => codes.map(c => OE.mapValue(all, c))
    .filter(v => typeof v === "number");
  const regionVals = level === 1 && IS_DISTRICT && !cat && m.id !== "population_context"
    ? numVals(regionDistrictCodes()) : [];
  const nbCodes = IS_DISTRICT ? neighbours() : [];
  const nbVals = level === 1 && !cat && m.id !== "population_context" ? numVals(nbCodes) : [];
  let trend = null;
  if (IS_DISTRICT && level === 1 && numeric &&
      m.trend_eligible === true) {
    const pts = OE.points(s, CODE)
      .filter(p => typeof p[1] === "number" && /^\d{4}$/.test(String(p[0])));
    if (pts.length >= 2 && pts[0][0] !== pts[pts.length - 1][0])
      trend = {from: pts[0][0], to: pts[pts.length - 1][0],
               delta: pts[pts.length - 1][1] - pts[0][1]};
  }
  const geoName = m.spatial_support === "regional_context"
      ? OE.regionName(REGION)
    : level === 3 ? (m.spatial_support === "aral_window_context"
        ? R("aral_window_label") : R("country_name"))
    : m.id === "baseline_water_stress" || m.id === "flood_risk_score"
      ? R("basin_label")
    : m.id === "ecoregion_dominant_name" ? v1Safe(m, val)
    : TITLE;
  return {m, s, val, when, note, n, range, all, level, geoName,
          theme: THEME_OF[m.id],
          regionMed: regionVals.length ? OE.median(regionVals) : null,
          nbMed: nbVals.length ? OE.median(nbVals) : null,
          nbN: nbVals.length, trend,
          med: cat || level !== 1 || m.id === "population_context" ? null : OE.median([...all.values()]
            .filter(v => typeof v === "number")),
          pct: numeric && level === 1 && m.rankable !== false && !OE.experimental(m) && m.id !== "population_context"
            ? pctile(val, all) : null};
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
  const bench = [];
  if (d.pct != null) bench.push(pctText(d));
  if (d.regionMed != null)
    bench.push(`${R("region_median_label")}: ${fmtVal(d.regionMed)}`);
  if (d.nbMed != null)
    bench.push(R("neighbours_median", {n: d.nbN}) + ": " + fmtVal(d.nbMed));
  if (d.med != null && typeof d.val === "number")
    bench.push(`${R("median_word")}: ${fmtVal(d.med)}`);
  if (d.range) bench.push(`${R("range_word")}: ${fmtVal(d.range[0])}–${fmtVal(d.range[1])}`);
  if (d.trend)
    bench.push(R("trend_label", {from: d.trend.from, to: d.trend.to,
      delta: (d.trend.delta > 0 ? "+" : "") + fmtVal(d.trend.delta) +
        " " + OE.unitLabel(m)}));
  if (d.note) bench.push(d.note);
  if (d.val == null) bench.push(R("missing_value"));
  return `<article class="row"><div class="rhead">` +
    `<div class="rname">${esc(OE.indLabel(m))} ` +
    `<span class="ev-level ev${d.level}">${esc(R("chip" + d.level))}</span>` +
    `<small>${OE.geoBadge(m)} · ${esc(d.geoName)}${OE.periodOf(m) ? " · " + OE.periodLine(m) : ""}</small></div>` +
    `<div class="rval">${d.val == null ? "—" : fmtInd(m, d.val) + " <small>" + esc(OE.unitLabel(m)) + "</small>"}</div></div>` +
    `<div class="rmeta">${esc(d.when || T("no_data"))}${bench.length ? " · " + esc(bench.join(" · ")) : ""}</div>` +
    OE.noteLine(m) + `</article>`;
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
    .map(c => values[c])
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
    ["landcover_trees_share_esri", "#1e6b34"],
    ["landcover_water_share_esri", "#4a90c2"],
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
    const lx = 10 + (i % 3) * 285, ly = 104 + Math.floor(i / 3) * 24;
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
    `</small>`;
}


/* ---------- UNEP (2025) containing-system context ----------
   Region/basin/country/named-place tables only. A value is shown
   only on an exact region match (Tashkent city has no row in the
   13-region tables and none is substituted); every row is level
   2 or 3, linked to the full table on unep.html, acknowledged
   below, and never allocated to the district. Scope omissions
   from the companion page stay omitted (table09 irrigated-share
   column, table10 built-up class). */
const UNEP_REGION_EN = {"1735": "Karakalpakstan", "1703": "Andijan",
  "1706": "Bukhara", "1708": "Jizzakh", "1710": "Kashkadarya",
  "1712": "Navoi", "1714": "Namangan", "1718": "Samarkand",
  "1722": "Surkhandarya", "1724": "Syrdarya",
  "1727": "Tashkent region", "1730": "Fergana", "1733": "Khorezm"};
function parseCsv(text) {
  const rows = []; let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else if (c !== "\r") field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const head = rows.shift() || [];
  return rows.filter(r => r.length > 1).map(r =>
    Object.fromEntries(head.map((h, i) => [h, r[i] ?? ""])));
}
const unepNum = v => v === "" || v == null ? "—" : fmtVal(parseFloat(v));
async function loadUnep() {
  const regionEn = UNEP_REGION_EN[REGION] || null;
  const geo = R("unep_region_geo", {region: OE.regionName(REGION)});
  const rows = [];
  const add = (tid, label, theme, level, when, value, geography) =>
    rows.push({id: "unep_" + tid, label: R("unep_table", {n: tid}) +
      " — " + R(label), theme, level, when, value, geo: geography,
      href: tid === "09–20" ? `unep.html?lang=${LANG}#chapter-3`
        : `unep.html?lang=${LANG}#table${tid.replace("–", "_")}`,
      source: "UNEP (2025) Atlas of Environmental Change — " +
        "Republic of Uzbekistan, Table " + tid});
  const files = {
    t02: "table02_climate_trends_precip_deficit_snow.csv",
    t06: "table06_aral_runoff_formation_by_country.csv",
    t09: "table09_soil_salinity_irrigated_land_by_region.csv",
    t10: "table10_evi_trend_landcover_by_region_2000_2014.csv",
    t1112: "table11_12_cropland_primary_production_degradation_by_region.csv",
    t1314: "table13_14_pasture_primary_production_degradation_by_region.csv",
    t15: "table15_pasture_degradation_field_assessment_by_region.csv",
    t16: "table16_pasture_vegetation_type_evi_trend.csv",
    t17: "table17_closed_forest_area_by_region_2000_2010.csv",
    t18: "table18_forest_shrub_primary_production_degradation_by_region.csv",
    t19: "table19_forest_type_evi_trend_2000_2024.csv",
    t20: "table20_protected_area_evi_trend_2000_2024.csv",
    t21: "table21_seismic_intensity_recurrence_by_city.csv"};
  const data = {};
  await Promise.all(Object.entries(files).map(async ([k, f]) => {
    try { data[k] = parseCsv(await OE.loadText("data/atlas/" + f)); }
    catch (e) { data[k] = null; }
  }));
  const regionRow = (k, field = "region_en") => regionEn && data[k]
    ? data[k].find(r => r[field] === regionEn) : null;
  const degrade = r => R("unep_degrade", {a: unepNum(r.weak_degradation_pct),
    b: unepNum(r.medium_degradation_pct), c: unepNum(r.strong_degradation_pct)});
  if (!regionEn)
    add("09–20", "t09", "land", 2, "—", R("unep_no_region"), geo);
  else {
    let r = regionRow("t09");
    if (r) add("09", "t09", "land", 2, OE.periodOf(D.soil_salinity_share_ece_gt4.m) ? "—" : "—",
      R("unep_saline", {a: unepNum(r.nonsaline_pct_of_irrigated),
        b: unepNum(r.weakly_saline_pct_of_irrigated),
        c: unepNum(r.medium_saline_pct_of_irrigated),
        d: unepNum(r.strongly_saline_pct_of_irrigated)}), geo);
    const t10 = (data.t10 || []).filter(x => x.region_en === regionEn &&
      x.land_cover_class_en !== "built_up_territories");
    if (t10.length) {
      const vals = t10.map(x => parseFloat(x.evi_trend_per_year_2000_2014))
        .filter(Number.isFinite);
      add("10", "t10", "land", 2, "2000–2014",
        R("unep_evi_range", {a: fmtVal(Math.min(...vals)),
          b: fmtVal(Math.max(...vals))}), geo);
    }
    r = regionRow("t1112");
    if (r) add("11–12", "t1112", "land", 2, "2001–2020", degrade(r), geo);
    r = regionRow("t1314");
    if (r) add("13–14", "t1314", "land", 2, "2001–2020", degrade(r), geo);
    r = regionRow("t15");
    add("15", "t15", "land", 2, "—", r
      ? R("unep_pasture_field", {a: unepNum(r.degraded_share_pct_as_printed),
          b: unepNum(r.productivity_decline_pct)})
      : R("unep_no_region"), geo);
    r = regionRow("t17");
    if (r) add("17", "t17", "biodiversity", 2, "2000 / 2010",
      R("unep_forest_share", {a: unepNum(r.forest_share_2000_pct_as_printed),
        b: unepNum(r.forest_share_2010_pct_as_printed)}), geo);
    r = regionRow("t18");
    if (r) add("18", "t18", "biodiversity", 2, "2001–2020", degrade(r), geo);
    const t20 = (data.t20 || []).filter(
      x => x.region_en_as_printed === regionEn);
    add("20", "t20", "biodiversity", 2, "2000–2024", t20.length
      ? R("unep_protected", {n: t20.length,
          a: fmtVal(Math.min(...t20.map(x =>
            parseFloat(x.mean_evi_growth_per_10_years_2000_2024)))),
          b: fmtVal(Math.max(...t20.map(x =>
            parseFloat(x.mean_evi_growth_per_10_years_2000_2024))))})
      : R("unep_no_region"), geo);
  }
  const t02 = data.t02 || [];
  const nat = ind => t02.find(x => x.indicator === ind &&
    x.statistic === "national_mean" &&
    (ind !== "precipitation_trend" || x.period === "1990-2023"));
  if (t02.length)
    add("02", "t02", "climate", 3, "1990–2023",
      R("unep_climate_nat", {a: unepNum(nat("precipitation_trend")?.value),
        b: unepNum(nat("climatic_water_deficit_trend")?.value),
        c: unepNum(nat("snow_cover_depth_trend")?.value)}),
      R("country_name"));
  const t06 = (data.t06 || []).filter(x => x.country_en === "Uzbekistan");
  if (t06.length) {
    const vol = basin => unepNum(
      t06.find(x => x.basin === basin)?.volume_km3_per_year);
    add("06", "t06", "water", 3, "—",
      R("unep_runoff", {a: vol("Amu Darya"), b: vol("Syr Darya"),
        c: vol("Amu+Syr total")}), R("country_name"));
  }
  for (const [k, tid, label, field] of [
      ["t16", "16", "t16", "evi_trend_per_year"],
      ["t19", "19", "t19", "mean_evi_trend_2000_2024"]]) {
    const vals = (data[k] || []).map(x => parseFloat(x[field]))
      .filter(Number.isFinite);
    if (vals.length)
      add(tid, label, "biodiversity", 3, k === "t19" ? "2000–2024" : "—",
        R("unep_evi_range", {a: fmtVal(Math.min(...vals)),
          b: fmtVal(Math.max(...vals))}), R("country_name"));
  }
  if (REGION === "1726") {
    const t21 = (data.t21 || []).filter(x => x.city_en === "Tashkent");
    const rec = i => t21.find(x => x.intensity_msk64 === i)
      ?.recurrence_period_years_as_printed || "—";
    if (t21.length)
      add("21", "t21", "hazards", 2, "—",
        R("unep_seismic", {city: OE.regionName(REGION),
          a: rec("7"), b: rec("8")}), geo);
  }
  return rows;
}
function unepSection() {
  return `<section class="report-section" id="report-unep">` +
    `<h2>${esc(R("unep_title"))}</h2>` +
    `<p class="report-intro">${esc(R("unep_intro"))}</p><div class="rows">` +
    UNEP_ROWS.map(r => `<article class="row"><div class="rhead">` +
      `<div class="rname">${esc(r.label)} ` +
      `<span class="ev-level ev${r.level}">${esc(R("chip" + r.level))}</span>` +
      `<small>${esc(r.geo)}${r.when !== "—" ? " · " + esc(r.when) : ""} · ` +
      `<a href="${esc(r.href)}">${esc(R("unep_open"))}</a></small></div></div>` +
      `<div class="rmeta">${esc(r.value)}</div></article>`).join("") +
    `</div><p class="note">${esc(R("unep_ack"))}</p></section>`;
}
/* Evidence summary near the top: counts computed for this
   district from the 75 series plus the UNEP context rows. */
function levelsSection() {
  const counts = {1: [0, 0], 2: [0, 0], 3: [0, 0]};
  for (const [, , ids] of SECTIONS)
    for (const id of ids) {
      const d = D[id];
      counts[d.level][1]++;
      if (d.val != null) counts[d.level][0]++;
    }
  for (const r of UNEP_ROWS) {
    counts[r.level][1]++;
    if (!r.value.includes(R("unep_no_region"))) counts[r.level][0]++;
  }
  const card = lvl => `<div class="level-card ev-card${lvl}">` +
    `<h3>${esc(R("level" + lvl))}</h3><p>${esc(R("level" + lvl + "_desc"))}</p>` +
    `<p class="level-count">${esc(R("coverage_line", {
      present: counts[lvl][0], total: counts[lvl][1],
      missing: counts[lvl][1] - counts[lvl][0]}))}</p></div>`;
  const eco = v1("ecoregion_dominant_name");
  return `<section class="report-section" id="report-levels">` +
    `<h2>${esc(R("levels_title"))}</h2>` +
    `<p class="report-intro">${esc(R("levels_intro"))}</p>` +
    `<p class="report-intro">${esc(IS_DISTRICT
      ? R("nesting_line", {district: TITLE,
          region: OE.regionName(REGION), eco})
      : R("nesting_region"))}</p>` +
    `<div class="levels">${card(1)}${card(2)}${card(3)}</div></section>`;
}
function crossSection() {
  const nb = IS_DISTRICT ? neighbours() : [];
  const ecoId = "ecoregion_dominant_name";
  const ecoVal = D[ecoId].val;
  const shared = nb.filter(c => {
    const v = OE.mapValue(D[ecoId].all, c);
    return v != null && v === ecoVal;
  }).length;
  const keyIds = ["climatic_water_deficit",
    "land_degradation_share_sdg1531",
    "pm25_exposure_population_weighted",
    "biodiversity_intactness_msa"];
  return `<section class="report-section" id="report-cross">` +
    `<h2>${esc(R("cross_title"))}</h2>` +
    `<p class="report-intro">${esc(R("cross_intro"))}</p>` +
    (nb.length ? `<h3>${esc(R("neighbours_label"))}</h3>` +
      `<p class="report-intro">` + nb.map(g => g.split("+").map(c =>
        `<a href="report.html?soato=${c}&report=analytical&lang=${LANG}">` +
        `${esc(OE.districtName(c))}</a>`).join(" + ")).join(" · ") + `</p>` +
      `<p class="report-intro">${esc(R("shared_eco", {n: nb.length,
        k: shared, eco: v1(ecoId)}))}</p>` +
      `<div class="rows">` + keyIds.map(id => {
        const d = D[id];
        return `<article class="row"><div class="rhead">` +
          `<div class="rname">${esc(OE.indLabel(d.m))} ` +
          `<span class="ev-level ev1">${esc(R("chip1"))}</span></div>` +
          `<div class="rval">${d.val == null ? "—"
            : fmtInd(d.m, d.val) + " <small>" +
              esc(OE.unitLabel(d.m)) + "</small>"}</div></div>` +
          `<div class="rmeta">${d.nbMed != null
            ? esc(R("neighbours_median", {n: d.nbN}) + ": " +
                fmtVal(d.nbMed)) : esc(R("missing_value"))}` +
          `${d.regionMed != null ? " · " + esc(R("region_median_label") +
            ": " + fmtVal(d.regionMed)) : ""}</div></article>`;
      }).join("") + `</div>` : "") +
    `<p class="report-intro">${esc(R("cross_basin"))}</p></section>`;
}

/* ---------- report assembly ---------- */
function coreBullets() {
  const stress = D.baseline_water_stress, deg = D.land_degradation_share_sdg1531,
        pm = D.pm25_exposure_population_weighted, msa = D.biodiversity_intactness_msa;
  const topHaz = HAZARDS.map(id => [id, hazardValue(id, "baseline")])
    .filter(([, v]) => v != null).sort((a, b) => b[1] - a[1])[0];
  const item = (claim, ev, sec) =>
    `<li><b>${esc(claim)}.</b> ${esc(ev)} <a href="#report-${sec}">§</a></li>`;
  const signal = (ids, key) => {
    const best = ids.map(id => D[id]).filter(d => d && d.pct != null)
      .sort((a, b) => b.pct - a.pct)[0];
    if (!best) return "";
    return item(R(key, {name: OE.indLabel(best.m)}),
      R("signal_ev", {value: fmtInd(best.m, best.val),
        unit: OE.unitLabel(best.m), pct: pctText(best),
        when: best.when}), best.theme);
  };
  return `<ul class="core-list">` +
    signal(["climatic_water_deficit", "land_degradation_share_sdg1531",
      "soil_salinity_share_ece_gt4", "pm25_exposure_population_weighted",
      "flood_hazard_undefended_100y_area_share",
      "landslide_susceptibility_high_share"], "strongest_concern") +
    signal(["biodiversity_intactness_msa", "soc_stock_0_30cm",
      "vegetation_fraction_sentinel", "tree_cover_ge30_share_2000",
      "surface_water_permanent_share"], "strongest_asset") +
    item(R("b_water_claim", {level: levelOf(D.climatic_water_deficit.pct)}),
      R("b_water_ev", {stress: v1("baseline_water_stress", 2),
        deficit: v1("climatic_water_deficit", 0),
        perm: v1("surface_water_permanent_share", 2)}), "water") +
    item(R("b_land_claim", {level: T("experimental_estimate")}),
      R("b_land_ev", {deg: v1("land_degradation_share_sdg1531"),
        med: fmtVal(deg.med),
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
      `<p class="mapcaption"><small>${OE.periodLine(D.era5_precipitation_normal_1991_2020_point.m)} · ${OE.periodLine(D.climatic_water_deficit.m)}</small></p>` +
      mapBlock("baseline_water_stress") +
      `<h3>${esc(R("chart_gw"))}</h3><div class="mapframe" id="report-gw"></div>` +
      `<p class="mapcaption"><b>${esc(R("gw_trend"))}</b> ` +
      `<span class="ev-level ev3">${esc(R("chip3"))}</span><br><small>` +
      esc(R("gw_note", {trend: fmtVal(GW.trend_2003_2022_mm_per_year),
                        se: fmtVal(GW.trend_se_mm_per_year)})) +
      `<br>${OE.periodLine(OE.meta("groundwater_storage_anomaly_g3p"))}</small></p>`;
  if (id === "land")
    return `<h3>${esc(R("chart_landcover"))}</h3>` + landcoverChart() +
      `<p class="mapcaption"><small>${OE.periodLine(D.landcover_rangeland_share_esri.m)}</small></p>` +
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
      `<p class="mapcaption"><small>${OE.periodLine(pm.m)}</small></p>` +
      `<div class="snapshot" id="pm-snapshot"><h3>${esc(R("pm_now"))}</h3>` +
      `<p class="snapshot-value" id="pm-now-value">—</p>` +
      `<p class="note" id="pm-now-note">${esc(R("loading"))}</p></div>` +
      mapBlock("pm25_exposure_population_weighted");
  }
  if (id === "hazards")
    return `<h3>${esc(R("chart_hazards"))}</h3>` + hazardChart() +
      `<p class="mapcaption"><small>${esc(T("hazard_index"))} 0–100</small></p>` +
      `<div class="rows">` + HAZARDS.map(hid =>
        `<article class="row"><div class="rhead"><div class="rname">${esc(T(HAZARD_KEYS[hid]))}` +
        `<small>${esc(R("exposure_label"))} · ${esc(T("hazard_index"))} 0–100</small></div>` +
        `<div class="rval">${fmtVal(hazardValue(hid, "baseline"))}</div></div>` +
        `<div class="rmeta">${esc(R("baseline"))}` +
        (hazardValue(hid, "ssp245") != null
          ? ` · SSP2-4.5: ${fmtVal(hazardValue(hid, "ssp245"))} · SSP5-8.5: ${fmtVal(hazardValue(hid, "ssp585"))}`
          : ` · ${esc(T("hazard_current_only"))}`) + `</div></article>`).join("") +
      `</div>`;
  if (id === "biodiversity")
    return mapBlock("biodiversity_intactness_msa");
  if (id === "climate")
    return mapBlock("cmip6_precipitation_change_pct_2041_2060_vs_1995_2014_ssp245_nex");
  return "";
}
function watchlist() {
  const concern = [
    "climatic_water_deficit", "land_degradation_share_sdg1531",
    "soil_salinity_share_ece_gt4", "pm25_exposure_population_weighted",
    "flood_hazard_undefended_100y_area_share",
    "landslide_susceptibility_high_share"];
  const assets = ["biodiversity_intactness_msa", "soc_stock_0_30cm",
    "vegetation_fraction_sentinel", "tree_cover_ge30_share_2000",
    "surface_water_permanent_share", "landcover_trees_share_esri"];
  const pick = ids => ids.map(id => D[id])
    .filter(d => d && d.pct != null).sort((a, b) => b.pct - a.pct)
    .slice(0, 4);
  const li = d => `<li><b>${esc(OE.indLabel(d.m))}:</b> ` +
    `${fmtInd(d.m, d.val)} ${esc(OE.unitLabel(d.m))} (${esc(pctText(d))}) ` +
    `<a href="#report-${d.theme}">§</a></li>`;
  const msa = D.biodiversity_intactness_msa;
  const missing = SECTIONS.flatMap(([, , ids]) => ids)
    .filter(id => D[id].val == null)
    .map(id => OE.indLabel(D[id].m));
  return `<p class="report-intro">${esc(R("watch_intro"))}</p><ul class="core-list">` +
    pick(concern).map(li).join("") +
    (msa.pct != null && msa.pct <= 40 ? li(msa) : "") +
    `</ul><h3>${esc(R("assets_title"))}</h3>` +
    `<p class="report-intro">${esc(R("assets_intro"))}</p><ul class="core-list">` +
    pick(assets).map(li).join("") +
    `</ul><h3>${esc(R("gaps_title"))}</h3><ul class="core-list">` +
    `<li>${esc(missing.length
      ? R("gaps_dynamic", {list: missing.join("; ")})
      : R("gaps_none"))}</li>` +
    ["gap1", "gap2", "gap3", "gap4"].map(k => `<li>${esc(R(k))}</li>`).join("") +
    `</ul>`;
}
function evidenceRows() {
  const rows = [];
  for (const [theme, , ids] of SECTIONS)
    for (const id of ids) {
      const d = D[id];
      rows.push({id, label: OE.indLabel(d.m), theme, level: d.level,
        when: d.when || OE.periodOf(d.m),
        value: d.val == null ? "—"
          : fmtInd(d.m, d.val) + " " + OE.unitLabel(d.m),
        geo: T("geo_" + d.m.spatial_support) + "; " + d.geoName +
          (d.note ? "; " + d.note : ""),
        source: OE.sourceShort(d.m), sourceFull: d.m.source});
    }
  for (const hid of HAZARDS)
    rows.push({id: "hazard_" + hid, label: T(HAZARD_KEYS[hid]),
      theme: "hazards", level: 1,
      when: R("baseline") + " / SSP2-4.5 / SSP5-8.5",
      value: [hazardValue(hid, "baseline"), hazardValue(hid, "ssp245"),
       hazardValue(hid, "ssp585")].map(v => v == null ? "—" : fmtVal(v))
       .join(" / ") + " (0–100)",
      geo: R("exposure_label"), source: "IMRS/HSE Atlas (2026)",
      sourceFull: "IMRS/HSE Atlas (2026), Plate IX (recomputed from open data)"});
  for (const r of UNEP_ROWS)
    rows.push({id: r.id, label: r.label, theme: r.theme, level: r.level,
      when: r.when, value: r.value, geo: r.geo,
      source: "UNEP (2025)", sourceFull: r.source});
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
      meta.textContent = String(d.current.time).replace("T", " ");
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
  const ids = SECTIONS.flatMap(s => s[2]);
  try {
    ADJ = (await OE.loadJSON("data/spatial_adjacency.json")).adjacency || {};
  } catch (e) { ADJ = {}; }
  await Promise.all(ids.map(loadIndicator));
  [HZ, GW, UNEP_ROWS] = await Promise.all([
    OE.loadJSON("data/climate_hazards_runtime.json"),
    OE.loadJSON("data/groundwater_g3p.json"),
    loadUnep().catch(() => [])]);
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
    `<details id="report-jump" class="report-jump no-print"><summary>${esc(T("nav_contents"))}</summary>` +
    `<nav aria-label="${esc(T("nav_contents"))}"></nav></details>` +
    `<div class="context">` +
    `<div class="ctx"><div class="lab">${esc(R("context_pop"))}</div><strong>${fmtVal(ctxSum("population_context"))} <small>${esc(OE.unitLabel(D.population_context.m))}</small></strong><div class="meta">${esc(D.population_context.when)}${IS_DISTRICT ? "" : " · " + esc(R("sum_districts"))}</div></div>` +
    `<div class="ctx"><div class="lab">${esc(R("context_area"))}</div><strong>${fmtVal(ctxSum("district_area_context"))} <small>km²</small></strong><div class="meta">${IS_DISTRICT ? "" : esc(R("sum_districts")) + " · "}${OE.periodLine(D.district_area_context.m)}</div></div>` +
    `<div class="ctx"><div class="lab">${esc(R("context_temp_now"))}</div><strong id="report-temp-now">—</strong><div class="meta" id="report-temp-meta"></div></div>` +
    `<div class="ctx"><div class="lab">${esc(R("context_temp_norm"))}</div><strong>${fmtVal(jan.val)} / ${fmtVal(jul.val)} <small>°C</small></strong><div class="meta">${esc(R("jan_jul"))} · ${OE.periodLine(jan.m)}</div></div>` +
    `</div>` + levelsSection() +
    `<section class="report-section" id="report-core"><h2>${esc(R("core"))}</h2>` +
    `<p class="report-intro">${esc(R("core_note"))}</p>${coreBullets()}</section>`;
  for (const [id] of SECTIONS)
    html += `<section class="report-section" id="report-${id}"><h2>${esc(R(SECTION_TITLE[id]))}</h2>` +
      sectionIntro(id) + sectionExtra(id) +
      `<div class="rows">${SECTIONS.find(s => s[0] === id)[2].map(rowHtml).join("")}</div></section>`;
  const ev = evidenceRows();
  html += unepSection() + crossSection() +
    `<section class="report-section" id="report-priorities"><h2>${esc(R("priorities"))}</h2>${watchlist()}</section>` +
    `<section class="report-section" id="report-methods"><h2>${esc(R("methods"))}</h2><ul class="core-list">` +
    ["m_scope", "m_levels", "m_unep", "m_modelled", "m_pct", "m_pm",
     "m_trend", "m_landdeg", "m_missing", "m_bounds"]
      .map(k => `<li>${esc(R(k))}</li>`).join("") + `</ul>` +
    `<p class="note"><a href="${OE.tumanUrl(code)}">${esc(R("tuman_link"))}</a></p></section>` +
    `<section class="report-section" id="report-evidence"><h2>${esc(R("evidence"))}</h2>` +
    `<div class="tablewrap"><table><thead><tr><th>${esc(R("ev_indicator"))}</th>` +
    `<th>${esc(R("ev_theme"))}</th><th>${esc(R("ev_level"))}</th>` +
    `<th>${esc(R("ev_when"))}</th><th>${esc(R("ev_value"))}</th>` +
    `<th>${esc(R("ev_geo"))}</th></tr></thead><tbody>` +
    ev.map(r => `<tr><td>${esc(r.label)}</td>` +
      `<td>${esc(R("theme_" + r.theme))}</td>` +
      `<td><span class="ev-level ev${r.level}">${esc(R("chip" + r.level))}</span></td>` +
      `<td>${esc(r.when)}</td><td>${esc(r.value)}</td>` +
      `<td>${esc(r.geo)}</td></tr>`).join("") +
    `<tr><td>${esc(R("pm_now"))}</td><td>${esc(R("theme_air"))}</td>` +
    `<td><span class="ev-level ev1">${esc(R("chip1"))}</span></td>` +
    `<td id="evidence-snapshot">—</td>` +
    `<td>—</td><td>${esc(T("geo_point_station"))}</td></tr>` +
    `</tbody></table></div><p class="note">${OE.sourcesLink()}</p></section>`;
  document.getElementById("app").innerHTML = html;
  const jump = document.getElementById("report-jump");
  const list = jump.querySelector("nav");
  document.querySelectorAll(".report-section[id]").forEach(section => {
    const a = document.createElement("a");
    a.href = "#"+section.id;
    a.textContent = section.querySelector("h2").textContent;
    section.tabIndex = -1;
    list.append(a);
  });
  list.addEventListener("click", e => {
    if (e.target.closest("a")) jump.open = false;
  });
  jump.addEventListener("keydown", e => {
    if (e.key === "Escape") { jump.open = false; jump.querySelector("summary").focus(); }
  });
  document.addEventListener("click", e => { if (!jump.contains(e.target)) jump.open = false; });
  OE.drawLocator(code, REGION, "report");  /* neighbours -> report */
  for (const id of ["baseline_water_stress", "land_degradation_share_sdg1531",
                    "pm25_exposure_population_weighted",
                    "biodiversity_intactness_msa",
                    "cmip6_precipitation_change_pct_2041_2060_vs_1995_2014_ssp245_nex"])
    drawReportMap(id);
  const gwEl = document.getElementById("report-gw");
  if (gwEl) gwEl.innerHTML = OE.gwChartSvg(GW);
  document.getElementById("report-print")
    .addEventListener("click", () => window.print());
  document.getElementById("report-csv").addEventListener("click", () => {
    const q = v => '"' + String(v ?? "").replaceAll('"', '""') + '"';
    const csv = [["indicator_id", "indicator", "theme", "evidence_level",
        "year_or_period", "value", "geography", "source"],
      ...ev.map(r => [r.id, r.label, r.theme, r.level, r.when, r.value,
        r.geo, r.sourceFull])]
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
