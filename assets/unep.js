/* Ochiq EcoAtlas UNEP companion (v1.2.0): 14 digitised tables from
   UNEP Atlas of Environmental Change — Republic of Uzbekistan
   (2025), reproduced for educational/non-commercial purposes with
   acknowledgement; not a UNEP publication, no endorsement, tables
   not CC BY, commercial use needs UNEP permission. Original
   synthesis in six chapters; values as printed, missing never
   zero, source errors preserved and marked. Ecological scope:
   table09 irrigated-share column and table10 built-up class are
   omitted from display (faithful CSVs retain them); no photos,
   maps or artwork. Lazy-loaded by assets/app.js only on
   unep.html; region labels reuse district_names via OE.regionName
   (Karakalpak fallback Uzbek Latin, never invented).
   String rows are [uz-Latn, uz-Cyrl, kaa, ru, en]; Karakalpak is
   a draft pending native review. */
(() => {
"use strict";
const S = {
title: ["UNEP atlas jadvallari", "UNEP атлас жадваллари", "UNEP atlas kesteleri", "Таблицы атласа UNEP", "UNEP atlas tables"],
intro: ["Bu sahifa UNEPning Özbekiston böyiça atrof-muhit atlasi (2025) dagi 14 ta raqamlaştirilgan jadvalni olti mavzu böyiça jamlaydi. Matnlar şu sahifa uçun yangidan yozilgan qisqa tahlil; raqamlar jadvalda körsatilganiça saqlangan.", "Бу саҳифа UNEPнинг Ўзбекистон бўйича атроф-муҳит атласи (2025) даги 14 та рақамлаштирилган жадвални олти мавзу бўйича жамлайди. Матнлар шу саҳифа учун янгидан ёзилган қисқа таҳлил; рақамлар жадвалда кўрсатилганича сақланган.", "Bul bet UNEPtiń Ózbekstan boyınsha qorshaǵan ortalıq atlası (2025) ndaǵı 14 sanlastırılǵan kesteni altı tema boyınsha jıynaydı. Tekstler usı bet ushın jańadan jazılǵan qısqa analiz; sanlar kestede kórsetilgeninshe saqlanǵan.", "Эта страница собирает 14 оцифрованных таблиц из атласа UNEP по Узбекистану (2025) в шести темах. Тексты — краткий синтез, написанный для этой страницы; цифры сохранены как напечатано.", "This page gathers 14 digitised tables from the UNEP atlas of Uzbekistan (2025) under six themes. The texts are short synthesis written for this page; the numbers are kept as printed."],
ack: ["Manba: Birlaşgan Millatlar Atrof-muhit dasturi (UNEP) (2025), Atlas of Environmental Change — Republic of Uzbekistan, Jeneva. Jadvallar manba körsatilgan holda faqat taʼlim va notijorat maqsadlarda qayta eʼlon qilingan. Bu UNEP naşri emas va UNEP tasdigini bildirmaydi; tijorat maqsadida foydalaniş uçun UNEPning oldindan yozma ruxsati kerak. Jadvallar CC BY litsenziyasida emas; asosiy maʼlumotlarning öz şartlari ham amal qiladi. Fotosuratlar, xaritalar va tasviriy materiallar qayta eʼlon qilinmagan.", "Манба: Бирлашган Миллатлар Атроф-муҳит дастури (UNEP) (2025), Atlas of Environmental Change — Republic of Uzbekistan, Женева. Жадваллар манба кўрсатилган ҳолда фақат таълим ва нотижорат мақсадларда қайта эълон қилинган. Бу UNEP нашри эмас ва UNEP тасдигини билдирмайди; тижорат мақсадида фойдаланиш учун UNEPнинг олдиндан ёзма рухсати керак. Жадваллар CC BY лицензиясида эмас; асосий маълумотларнинг ўз шартлари ҳам амал қилади. Фотосуратлар, хариталар ва тасвирий материаллар қайта эълон қилинмаган.", "Derek: Birlesken Milletler Qorshaǵan ortalıq baǵdarlaması (UNEP) (2025), Atlas of Environmental Change — Republic of Uzbekistan, Jeneva. Kesteler derek kórsetilgen halda tek bilimlendiriw hám kommerciyalıq emes maqsetlerde qayta járiyalanǵan. Bul UNEP basılımı emes hám UNEP tastıyıqlawın bildirmeydi; kommerciyalıq maqsette paydalanıw ushın UNEPtiń aldın ala jazba ruqsatı kerek. Kesteler CC BY licenziyasında emes; tiykarǵı maǵlıwmatlardıń óz shártleri de ámel qıladı. Fotosúwretler, kartalar hám súwret materialları qayta járiyalanbaǵan.", "Источник: Программа ООН по окружающей среде (UNEP) (2025), Atlas of Environmental Change — Republic of Uzbekistan, Женева. Таблицы воспроизводятся с указанием источника только в образовательных и некоммерческих целях. Это не публикация UNEP и не означает одобрения UNEP; для коммерческого использования нужно предварительное письменное разрешение UNEP. Таблицы не распространяются по лицензии CC BY; условия исходных данных также сохраняются. Фотографии, карты и изобразительные материалы не воспроизводятся.", "Source: United Nations Environment Programme (UNEP) (2025), Atlas of Environmental Change — Republic of Uzbekistan, Geneva. The tables are reproduced with acknowledgement for educational and non-commercial purposes only. This is not a UNEP publication and does not imply UNEP endorsement; commercial use requires prior written UNEP permission. The tables are not under a CC BY licence; the terms of the underlying data also remain in force. Photographs, maps and artwork are not reproduced."],
scope: ["Faqat ekologik mazmun körsatiladi. Qiymatlar hudud, mamlakat, havza, şahar yoki nomlangan hudud darajasida — tuman qiymati emas va reyestr, tuman profili yoki reytingga qöşilmaydi; hisobotda faqat belgilangan 2-/3-daraja kontekst sifatida beriladi. Çiziqça yetişmayotgan yoki qöllanilmaydigan qiymatni bildiradi, nol emas; bosilgan nol nol bölib qoladi. Modellaştirilgan, prognoz va tarixiy qiymatlar şunday belgilanadi. Manbadagi xatolar tuzatilmaydi va uluşlar qayta normallaştirilmaydi.", "Фақат экологик мазмун кўрсатилади. Қийматлар ҳудуд, мамлакат, ҳавза, шаҳар ёки номланган ҳудуд даражасида — туман қиймати эмас ва реестр, туман профили ёки рейтингга қўшилмайди; ҳисоботда фақат белгиланган 2-/3-даража контекст сифатида берилади. Чизиқча етишмаётган ёки қўлланилмайдиган қийматни билдиради, нол эмас; босилган нол нол бўлиб қолади. Моделлаштирилган, прогноз ва тарихий қийматлар шундай белгиланади. Манбадаги хатолар тузатилмайди ва улушлар қайта нормаллаштирилмайди.", "Tek ekologiyalıq mazmun kórsetiledi. Mánisler aymaq, mámleket, basseyn, qala yaki atalǵan aymaq dárejesinde — rayon mánisi emes hám reyestr, rayon profili yaki reytingge qosılmaydı; esabatta tek belgilengen 2-/3-dáreje kontekst sıpatında beriledi. Sızıqsha jetispeytuǵın yaki qollanılmaytuǵın mánisti bildiredi, nol emes; basılǵan nol nol bolıp qaladı. Modellestirilgen, prognoz hám tariyxıy mánisler solay belgilenedi. Derektegi qáteler dúzetilmeydi hám úlesler qayta normallastırılmaydı.", "Показывается только экологическое содержание. Значения даны на уровне региона, страны, бассейна, города или именованной территории — это не районные значения, и они не добавляются в реестр, профили районов или рейтинги; в отчёте они даны только как обозначенный контекст уровней 2/3. Тире означает отсутствующее или неприменимое значение, а не ноль; напечатанный ноль остаётся нулём. Модельные, прогнозные и исторические значения обозначены как таковые. Ошибки источника не исправляются, а доли не перенормируются.", "Only ecological content is shown. Values are at region, country, basin, city or named-area level — never district values, and they are not added to the registry, district profiles or rankings; in the report they appear only as labelled level 2/3 context. A dash means missing or not applicable, never zero; a printed zero stays zero. Modelled, forecast and historical values are labelled as such. Source errors are not corrected and shares are not renormalised."],
names_note: ["Nomlar tarjima yoki transliteratsiya qilingan. CSV faylida rusça asl nomlar saqlangan. Qoraqalpoqça nomi tasdiqlanmagan hududlar özbek lotin yozuvida berilgan.",
 "Номлар таржима ёки транслитерация қилинган. CSV файлида русча асл номлар сақланган. Қорақалпоқча номи тасдиқланмаган ҳудудлар ўзбек лотин ёзувида берилган.",
 "Atamalar awdarılǵan yamasa transliteraciya etilgen. CSV faylında rus tilindegi atamalar saqlanǵan. Qaraqalpaqsha atı tastıyıqlanbaǵan aymaqlardıń atları ózbek tilinde latın jazıwında berilgen.",
 "Названия переведены или транслитерированы. В CSV сохранены русские названия из оригинала. При отсутствии подтверждённого каракалпакского названия региона используется узбекская латиница.",
 "Names are translated or transliterated. The CSV retains the printed Russian names. Regions without verified Karakalpak names use Uzbek Latin."],
how: ["Jadvalni oçiş uçun «Jadvalni oçiş» tugmasini bosing. CSV — sodiq raqamlaştirilgan nusxa: körsatilmaydigan ustun yoki sinf ham, sifat belgilarining töliq matni ham unda saqlanadi.", "Жадвални очиш учун «Жадвални очиш» тугмасини босинг. CSV — содиқ рақамлаштирилган нусха: кўрсатилмайдиган устун ёки синф ҳам, сифат белгиларининг тўлиқ матни ҳам унда сақланади.", "Kesteni ashıw ushın «Kesteni ashıw» túymesin basıń. CSV — sadıq sanlastırılǵan nusqa: kórsetilmeytuǵın baǵana yaki klass ta, sapa belgileriniń tolıq teksti de onda saqlanadı.", "Нажмите «Открыть таблицу», чтобы открыть таблицу. CSV — верная оцифрованная копия: в нём сохраняются и непоказанные столбцы или классы, и полный текст флагов качества.", "Select Open table to open a table. The CSV is the faithful digitisation: omitted columns or classes and the full quality-flag text remain in it."],
open_table: ["Jadvalni oçiş ({n} qator)", "Жадвални очиш ({n} қатор)", "Kesteni ashıw ({n} qatar)", "Открыть таблицу ({n} строк)", "Open table ({n} rows)"],
contents: ["Mavzular", "Мавзулар", "Temalar", "Темы", "Themes"],
geography: ["Geografiya", "География", "Geografiya", "География", "Geography"],
period: ["Davr", "Давр", "Dáwir", "Период", "Period"],
unit: ["Birlik", "Бирлик", "Birlik", "Единица", "Unit"],
caveat_qa: ["Çeklov va sifat nazorati", "Чеклов ва сифат назорати", "Sheklew hám sapa qadaǵalawı", "Ограничения и контроль качества", "Caveats and quality checks"],
download_csv: ["CSV yuklab oliş", "CSV юклаб олиш", "CSV júklep alıw", "Скачать CSV", "Download CSV"],
source_table: ["UNEP (2025), {n}-jadval", "UNEP (2025), {n}-жадвал", "UNEP (2025), {n}-keste", "UNEP (2025), таблица {n}", "UNEP (2025), Table {n}"],
loading: ["Yuklanmoqda…", "Юкланмоқда…", "Júklenbekte…", "Загрузка…", "Loading…"],
load_error: ["Bu jadval yuklanmadi. CSV havolasidan foydalaning.", "Бу жадвал юкланмади. CSV ҳаволасидан фойдаланинг.", "Bul keste júklenbedi. CSV siltemesinen paydalanıń.", "Эта таблица не загрузилась. Воспользуйтесь ссылкой CSV.", "This table did not load. Use the CSV link."],
marker_note: ["† — sifat nazorati belgisi: yuqoridagi izohni öqing.", "† — сифат назорати белгиси: юқоридаги изоҳни ўқинг.", "† — sapa qadaǵalawı belgisi: joqarıdaǵı túsindirmesin oqıń.", "† — отметка контроля качества: см. примечание выше.", "† — quality-check marker: see the note above."],
as_printed: ["bosilganiça", "босилганича", "basılǵanınsha", "как напечатано", "as printed"],
not_applicable: ["qöllanilmaydi", "қўлланилмайди", "qollanılmaydı", "не применимо", "not applicable"],
no_recurrence: ["takrorlaniş davri berilmagan", "такрорланиш даври берилмаган", "tákirarlanıw dáwiri berilmegen", "период повторяемости не дан", "no recurrence period given"],
derived: ["hosila", "ҳосила", "tuwındı", "производное", "derived"],
total: ["Jami", "Жами", "Jámi", "Всего", "Total"],
plates_link: ["Atlas sahifalari", "Атлас саҳифалари", "Atlas betleri", "Страницы атласа", "Atlas plates"],
data_link: ["Maʼlumotlar va manbalar", "Маълумотлар ва манбалар", "Maǵlıwmatlar hám derekler", "Данные и источники", "Data and sources"],
provenance_link: ["Kelib çiqişi (provenance.json)", "Келиб чиқиши (provenance.json)", "Kelis shıǵıwı (provenance.json)", "Происхождение (provenance.json)", "Provenance (provenance.json)"],
aral_link: ["Orol dengizi sahifasi", "Орол денгизи саҳифаси", "Aral teńizi beti", "Страница Аральского моря", "Aral Sea page"],
link_deficit: ["Iqlimiy suv defitsiti qatori", "Иқлимий сув дефицити қатори", "Klimatlıq suw deficiti qatarı", "Ряд климатического водного дефицита", "Climatic water deficit series"],
link_precip_normal: ["Yoğin normasi qatori", "Ёғин нормаси қатори", "Jawın norması qatarı", "Ряд нормы осадков", "Precipitation normal series"],
link_surface_water: ["Doimiy sirt suvi qatori", "Доимий сирт суви қатори", "Turaqlı bet suwı qatarı", "Ряд постоянных поверхностных вод", "Permanent surface water series"],
link_salinity: ["Tuproq şörlanişi qatori", "Тупроқ шўрланиши қатори", "Topıraq duzlanıwı qatarı", "Ряд засоления почв", "Soil salinity series"],
link_degradation: ["Yer degradatsiyasi qatori", "Ер деградацияси қатори", "Jer degradaciyası qatarı", "Ряд деградации земель", "Land degradation series"],
link_forest_area: ["Örmon maydoni qatori", "Ўрмон майдони қатори", "Orman maydanı qatarı", "Ряд площади лесов", "Forest area series"],
link_protected: ["Qöriqlanadigan hududlar qatori", "Қўриқланадиган ҳудудлар қатори", "Qorǵalatuǵın aymaqlar qatarı", "Ряд охраняемых территорий", "Protected areas series"],
link_biodiversity: ["Bioxilma-xillik qatori", "Биохилма-хиллик қатори", "Biohár túrlilik qatarı", "Ряд биоразнообразия", "Biodiversity series"],
ch1_title: ["Iqlim, yoğin va qor", "Иқлим, ёғин ва қор", "Klimat, jawın hám qar", "Климат, осадки и снег", "Climate, precipitation and snow"],
ch1_body: ["Yoğin trendi uzoq davrda mamlakat böyiça biroz musbat, 1990-yildan keyin esa manfiy; iqlimiy suv defitsiti trendi ikkala davrda ham ösgan va keyingi davrda kuçaygan. Qor qoplami qalinligi trendi manfiy, 2040-yil uçun yoğinning ösişi esa qöpol modellaştirilgan baho — kafolat emas. Şuning uçun bu jadvalni yoğin normalari va suv defitsiti qatorlari bilan birga, hududiy eng yuqori va eng past qiymatlarni barça hududlar örtaçasi deb öqimasdan köring.", "Ёғин тренди узоқ даврда мамлакат бўйича бироз мусбат, 1990-йилдан кейин эса манфий; иқлимий сув дефицити тренди иккала даврда ҳам ўсган ва кейинги даврда кучайган. Қор қоплами қалинлиги тренди манфий, 2040-йил учун ёғиннинг ўсиши эса қўпол моделлаштирилган баҳо — кафолат эмас. Шунинг учун бу жадвални ёғин нормалари ва сув дефицити қаторлари билан бирга, ҳудудий энг юқори ва энг паст қийматларни барча ҳудудлар ўртачаси деб ўқимасдан кўринг.", "Jawın trendi uzaq dáwirde mámleket boyınsha azıraq oń, 1990-jıldan keyin bolsa teris; klimatlıq suw deficiti trendi eki dáwirde de ósken hám keyingi dáwirde kúshayǵan. Qar qaplamı qalıńlıǵı trendi teris, 2040-jıl ushın jawınnıń ósiwi bolsa iri modellestirilgen baha — kepillik emes. Sonlıqtan bul kesteni jawın normaları hám suw deficiti qatarları menen birge, aymaqlıq eń joqarı hám eń tómen mánislerdi barlıq aymaqlar ortashası dep oqımastan kóriń.", "Тренд осадков за долгий период по стране слегка положительный, а после 1990 года — отрицательный; тренд климатического водного дефицита рос в оба периода и усилился в позднем. Тренд толщины снежного покрова отрицательный, а рост осадков к 2040 году — грубая модельная оценка, а не гарантия. Поэтому читайте эту таблицу вместе с нормами осадков и рядом водного дефицита, не принимая региональные максимум и минимум за среднее по всем регионам.", "The precipitation trend is slightly positive nationally over the long period but negative since 1990; the climatic water deficit trend rose in both periods and strengthened in the later one. Snow-cover depth trends downward, while the expected precipitation increase by 2040 is a coarse modelled estimate, not a guarantee. Read this table with the precipitation normals and water-deficit series, without treating the regional maximum and minimum as an average of all regions."],
ch2_title: ["Orol havzasi suvi", "Орол ҳавзаси суви", "Aral basseyni suwı", "Вода бассейна Арала", "Aral basin water"],
ch2_body: ["Sirt oqimi asosan yuqori oqimda şakllanadi: Amudaryoda Tojikiston, Sirdaryoda Qirgiziston uluşi eng katta, Özbekistonning ikki daryo böyiça uluşi kiçik. Suv omborlariga oqimda qor va muzliklar muhim; 2041–2050-yillar uçun eng katta kamayiş prognozlari modellaştirilgan va baza şartlari körsatilmagan. Bu ekologik kontekst Orol va delta uçun suv kelib çiqişini tuşuntiradi, suv taqsimoti haqida xulosa bermaydi.", "Сирт оқими асосан юқори оқимда шаклланади: Амударёда Тожикистон, Сирдарёда Қиргизистон улуши энг катта, Ўзбекистоннинг икки дарё бўйича улуши кичик. Сув омборларига оқимда қор ва музликлар муҳим; 2041–2050-йиллар учун энг катта камайиш прогнозлари моделлаштирилган ва база шартлари кўрсатилмаган. Бу экологик контекст Орол ва делта учун сув келиб чиқишини тушунтиради, сув тақсимоти ҳақида хулоса бермайди.", "Bet aǵımı tiykarınan joqarı aǵımda qáliplesedi: Ámiwdáryada Tájikstan, Sırdáryada Qırǵızstan úlesi eń úlken, Ózbekstannıń eki dárya boyınsha úlesi kishi. Suw saqlaǵıshlarına aǵımda qar hám muzlıqlar áhmiyetli; 2041–2050-jıllar ushın eń úlken kemeyiw prognozları modellestirilgen hám baza shártleri kórsetilmegen. Bul ekologiyalıq kontekst Aral hám delta ushın suw kelip shıǵıwın túsindiredi, suw bólistiriw haqqında juwmaq bermeydi.", "Поверхностный сток формируется главным образом в верховьях: на Амударье наибольшая доля у Таджикистана, на Сырдарье — у Кыргызстана, а доля Узбекистана по двум рекам невелика. В притоке в водохранилища важны снег и ледники; прогнозы максимального снижения к 2041–2050 годам модельные, а базовые условия не указаны. Этот экологический контекст объясняет происхождение воды для Арала и дельты, но не даёт выводов о распределении воды.", "Surface runoff forms mainly upstream: Tajikistan accounts for the largest share on the Amu Darya and Kyrgyzstan on the Syr Darya, while Uzbekistan forms a small share across the two rivers. Snow and glaciers matter in reservoir inflow; the maximum-decline forecasts for 2041–2050 are modelled and their baseline conditions are not stated. This ecological context explains where water for the Aral and its delta comes from; it does not support conclusions about water allocation."],
ch3_title: ["Yer, tuproq va ösimlik mahsuldorligi", "Ер, тупроқ ва ўсимлик маҳсулдорлиги", "Jer, topıraq hám ósimlik ónimdarlıǵı", "Земля, почвы и продуктивность растительности", "Land, soils and vegetation productivity"],
ch3_body: ["Suğoriladigan yerlarning qariyb yarmi turli darajada şörlangan, şörlaniş ayniqsa Qoraqalpoğiston va Xorazmda kuçli. Birlamçi mahsulot trendi böyiça degradatsiya sinflari ekin va yaylov yerlarida keng tarqalgan, ammo dala bahosi bilan masofadan zondlaş bahosi bir xil ölçov emas. Ösimlik turlari böyiça EVI trendi ham har xil: şuvoq jamoalarida manfiy, töqay örmonlaridagi turli öt jamoalarida musbat. Maxraj va usul farqini hisobga olmasdan hududlarni soliştiriş xato xulosa beradi.", "Суғориладиган ерларнинг қарийб ярми турли даражада шўрланган, шўрланиш айниқса Қорақалпоғистон ва Хоразмда кучли. Бирламчи маҳсулот тренди бўйича деградация синфлари экин ва яйлов ерларида кенг тарқалган, аммо дала баҳоси билан масофадан зондлаш баҳоси бир хил ўлчов эмас. Ўсимлик турлари бўйича EVI тренди ҳам ҳар хил: шувоқ жамоаларида манфий, тўқай ўрмонларидаги турли ўт жамоаларида мусбат. Махраж ва усул фарқини ҳисобга олмасдан ҳудудларни солиштириш хато хулоса беради.", "Suwǵarılatuǵın jerlerdiń derlik yarımı hár túrli dárejede duzlanǵan, duzlanıw ásirese Qaraqalpaqstan hám Xorezmde kúshli. Birlemshi ónim trendi boyınsha degradaciya klassları egin hám jaylaw jerlerinde keń tarqalǵan, biraq dala bahası menen aralıqtan zondlaw bahası birdey ólshew emes. Ósimlik túrleri boyınsha EVI trendi de hár qıylı: juwsan jámáátlerinde teris, toǵay ormanlarındaǵı hár túrli shóp jámáátlerinde oń. Bólim hám usıl parqın esapqa almastan aymaqlardı salıstırıw qáte juwmaq beredi.", "Почти половина орошаемых земель засолена в разной степени, особенно сильно в Каракалпакстане и Хорезмской области. Классы деградации по тренду первичной продукции широко распространены на пашне и пастбищах, но полевая оценка и оценка по дистанционному зондированию — не одно и то же измерение. Тренд EVI по типам растительности тоже различается: отрицательный у полынных сообществ и положительный у разнотравных сообществ в тугайных лесах. Сравнение регионов без учёта знаменателя и метода даст неверный вывод.", "Almost half of irrigated land is saline to some degree, most strongly in Karakalpakstan and Khorezm. Primary-production degradation classes are widespread on cropland and pasture, but field assessment and remote-sensing assessment are not the same measurement. EVI trends also differ by vegetation type: negative for wormwood communities and positive for forb communities in tugai forests. Comparing regions without allowing for denominator and method will mislead."],
ch4_title: ["Örmon va butazor", "Ўрмон ва бутазор", "Orman hám putalıq", "Лес и кустарники", "Forest and shrubland"],
ch4_body: ["Yopiq örmon maydoni 2000–2010-yillarda mamlakat böyiça keskin kamaygan deb körsatilgan, ammo bu qoplama 10 foizdan yuqori bolgan örmon taʼrifi va bitta şubhali hududiy qiymat bilan birga öqilişi kerak. Örmon va butazor birgalikdagi maydon ança katta, çunki saksovul va butazor ham kiradi — ikki jadval bir xil örmonni ölçamaydi. EVI trendi saksovul va buta jamoalarida manfiy, aralaş va ignabargli örmonlarda musbat; tiklaş işlarida taʼrif farqini saqlab qoliş muhim.", "Ёпиқ ўрмон майдони 2000–2010-йилларда мамлакат бўйича кескин камайган деб кўрсатилган, аммо бу қоплама 10 фоиздан юқори болган ўрмон таърифи ва битта шубҳали ҳудудий қиймат билан бирга ўқилиши керак. Ўрмон ва бутазор биргаликдаги майдон анча катта, чунки саксовул ва бутазор ҳам киради — икки жадвал бир хил ўрмонни ўлчамайди. EVI тренди саксовул ва бута жамоаларида манфий, аралаш ва игнабаргли ўрмонларда мусбат; тиклаш ишларида таъриф фарқини сақлаб қолиш муҳим.", "Jabıq orman maydanı 2000–2010-jıllarda mámleket boyınsha keskin kemeygen dep kórsetilgen, biraq bul qaplama 10 procentten joqarı bolǵan orman anıqlaması hám bir gúmanlı aymaqlıq mánis penen birge oqılıwı kerek. Orman hám putalıq birgeliktegi maydan ansha úlken, sebebi seksewil hám putalıq ta kiredi — eki keste birdey ormandı ólshemeydi. EVI trendi seksewil hám puta jámáátlerinde teris, aralas hám iyne japıraqlı ormanlarda oń; tiklew islerinde anıqlama parqın saqlap qalıw áhmiyetli.", "Площадь сомкнутого леса по стране в 2000–2010 годах показана резко сократившейся, но читать это нужно вместе с определением леса с покрытием выше 10 процентов и одним сомнительным региональным значением. Совместная площадь леса и кустарников намного больше, потому что включает саксаул и кустарники, — две таблицы измеряют не один и тот же лес. Тренд EVI отрицателен у саксаульников и кустарниковых сообществ и положителен у смешанных и хвойных лесов; в восстановительной работе важно сохранять различие определений.", "Closed forest area is shown falling sharply nationally between 2000 and 2010, but that must be read with the definition of canopy above 10 percent and one suspect regional value. Forest and shrubland together cover a much larger area because saxaul and shrubs are included — the two tables do not measure the same forest. EVI trends are negative for saxaul and shrub communities and positive for mixed and coniferous forests; keeping the definitions apart matters for restoration work."],
ch5_title: ["Qöriqlanadigan hududlar", "Қўриқланадиган ҳудудлар", "Qorǵalatuǵın aymaqlar", "Охраняемые территории", "Protected areas"],
ch5_body: ["Qöriqlanadigan hududlarda EVIning 10 yillik örtaça ösişi musbat ham, manfiy ham; zonalar alohida qatorlarda berilgan va ularni qöşib yuboriş mumkin emas. Yaşillik trendi öz-özidan bioxilma-xillik yoki hudud holatining töliq bahosi emas. Hudud böyiça guruhlaşdagi xatolar saqlangan va belgilangan, şuning uçun hududiy yiğindi çiqarilmagan.", "Қўриқланадиган ҳудудларда EVIнинг 10 йиллик ўртача ўсиши мусбат ҳам, манфий ҳам; зоналар алоҳида қаторларда берилган ва уларни қўшиб юбориш мумкин эмас. Яшиллик тренди ўз-ўзидан биохилма-хиллик ёки ҳудуд ҳолатининг тўлиқ баҳоси эмас. Ҳудуд бўйича гуруҳлашдаги хатолар сақланган ва белгиланган, шунинг учун ҳудудий йиғинди чиқарилмаган.", "Qorǵalatuǵın aymaqlarda EVIdiń 10 jıllıq ortasha ósiwi oń da, teris te; zonalar bólek qatarlarda berilgen hám olardı qosıp jiberiw múmkin emes. Jasıl trendi óz-ózinen biohár túrlilik yaki aymaq jaǵdayınıń tolıq bahası emes. Aymaq boyınsha toparlawdaǵı qáteler saqlanǵan hám belgilengen, sonlıqtan aymaqlıq jıyındı shıǵarılmaǵan.", "Средний рост EVI за 10 лет на охраняемых территориях бывает и положительным, и отрицательным; зоны даны отдельными строками, и складывать их нельзя. Тренд зелёности сам по себе не является полной оценкой биоразнообразия или состояния территории. Ошибки группировки по регионам сохранены и отмечены, поэтому региональные итоги не выводятся.", "Mean EVI growth per 10 years in protected areas is sometimes positive and sometimes negative; zones are separate rows and must not be added together. A greenness trend alone is not a full assessment of biodiversity or site condition. Faulty regional grouping is preserved and marked, so no regional totals are derived."],
ch6_title: ["Seysmik xavf", "Сейсмик хавф", "Seysmikalıq qáwip", "Сейсмическая опасность", "Seismic hazard"],
ch6_body: ["Jadval har bir şahar uçun MSK-64 intensivligi va takrorlaniş davrini beradi: masalan, Toşkentda 7 ball 25 yil, 8 ball 100 yil deb körsatilgan. Çiziqça takrorlaniş davri berilmaganini bildiradi, xavf yöq degani emas; davr ehtimollikka aylantirilmagan. Şaharlar tuman emas, şuning uçun qiymatlar tuman profiliga köçirilmaydi; ular tayyorgarlik konteksti uçun.", "Жадвал ҳар бир шаҳар учун MSK-64 интенсивлиги ва такрорланиш даврини беради: масалан, Тошкентда 7 балл 25 йил, 8 балл 100 йил деб кўрсатилган. Чизиқча такрорланиш даври берилмаганини билдиради, хавф йўқ дегани эмас; давр эҳтимолликка айлантирилмаган. Шаҳарлар туман эмас, шунинг учун қийматлар туман профилига кўчирилмайди; улар тайёргарлик контексти учун.", "Keste hár bir qala ushın MSK-64 intensivligi hám tákirarlanıw dáwirin beredi: mısalı, Tashkentte 7 ball 25 jıl, 8 ball 100 jıl dep kórsetilgen. Sızıqsha tákirarlanıw dáwiri berilmegenin bildiredi, qáwip joq degeni emes; dáwir itimallıqqa aylandırılmaǵan. Qalalar rayon emes, sonlıqtan mánisler rayon profiline kóshirilmeydi; olar tayarlıq konteksti ushın.", "Таблица даёт для каждого города интенсивность по MSK-64 и период повторяемости: например, для Ташкента 7 баллов — 25 лет, 8 баллов — 100 лет. Тире означает, что период повторяемости не дан, а не что опасности нет; период не пересчитывается в вероятность. Города — не районы, поэтому значения не переносятся в профили районов; это контекст для готовности.", "The table gives MSK-64 intensity and recurrence period for each city: for Tashkent, for example, intensity 7 is shown as 25 years and intensity 8 as 100 years. A dash means no recurrence period is given, not that there is no hazard; periods are not converted into probabilities. Cities are not districts, so the values are not carried into district profiles; they are preparedness context."],
geo_national_extremes: ["Özbekiston va eng yuqori/past qiymatli hudud yoki şahar", "Ўзбекистон ва энг юқори/паст қийматли ҳудуд ёки шаҳар", "Ózbekstan hám eń joqarı/tómen mánisli aymaq yaki qala", "Узбекистан и регион или город с максимальным/минимальным значением", "Uzbekistan and the region or city with the maximum/minimum"],
geo_country_basin: ["Mamlakat × havza", "Мамлакат × ҳавза", "Mámleket × basseyn", "Страна × бассейн", "Country × basin"],
geo_reservoirs: ["Nomlangan suv omborlari (Markaziy Osiyo)", "Номланган сув омборлари (Марказий Осиё)", "Atalǵan suw saqlaǵıshları (Oraylıq Aziya)", "Именованные водохранилища (Центральная Азия)", "Named reservoirs (Central Asia)"],
geo_regions: ["13 hudud va Özbekiston", "13 ҳудуд ва Ўзбекистон", "13 aymaq hám Ózbekstan", "13 регионов и Узбекистан", "13 regions and Uzbekistan"],
geo_regions_7: ["7 hudud va körsatilgan hududlar jami", "7 ҳудуд ва кўрсатилган ҳудудлар жами", "7 aymaq hám kórsetilgen aymaqlar jámi", "7 регионов и итог по указанным регионам", "7 regions and the total of listed regions"],
geo_national_types: ["Mamlakat böyiça, turlar kesimida", "Мамлакат бўйича, турлар кесимида", "Mámleket boyınsha, túrler kesiminde", "По стране, по типам", "National, by type"],
geo_protected: ["Nomlangan qöriqlanadigan hududlar va zonalar", "Номланган қўриқланадиган ҳудудлар ва зоналар", "Atalǵan qorǵalatuǵın aymaqlar hám zonalar", "Именованные охраняемые территории и зоны", "Named protected areas and zones"],
geo_cities: ["10 şahar", "10 шаҳар", "10 qala", "10 городов", "10 cities"],
period_t02: ["1960–2023, 1990–2023, qor 1960–2024/1990–2024, 2040 (1970–2000 ga nisbatan)", "1960–2023, 1990–2023, қор 1960–2024/1990–2024, 2040 (1970–2000 га нисбатан)", "1960–2023, 1990–2023, qar 1960–2024/1990–2024, 2040 (1970–2000 ǵa salıstırǵanda)", "1960–2023, 1990–2023, снег 1960–2024/1990–2024, 2040 (к 1970–2000)", "1960–2023, 1990–2023, snow 1960–2024/1990–2024, 2040 (against 1970–2000)"],
period_longterm_unstated: ["Uzoq muddatli örtaça; davr körsatilmagan", "Узоқ муддатли ўртача; давр кўрсатилмаган", "Uzaq múddetli ortasha; dáwir kórsetilmegen", "Долгосрочное среднее; период не указан", "Long-term mean; period not stated"],
period_forecast: ["Prognoz: 2021–2030 va 2041–2050", "Прогноз: 2021–2030 ва 2041–2050", "Prognoz: 2021–2030 hám 2041–2050", "Прогноз: 2021–2030 и 2041–2050", "Forecast: 2021–2030 and 2041–2050"],
period_unstated: ["Yil körsatilmagan", "Йил кўрсатилмаган", "Jıl kórsetilmegen", "Год не указан", "Year not stated"],
period_2000_2014: ["2000–2014", "2000–2014", "2000–2014", "2000–2014", "2000–2014"],
period_2001_2020: ["2001–2020", "2001–2020", "2001–2020", "2001–2020", "2001–2020"],
period_2000_2010: ["2000 va 2010", "2000 ва 2010", "2000 hám 2010", "2000 и 2010", "2000 and 2010"],
period_2000_2024: ["2000–2024", "2000–2024", "2000–2024", "2000–2024", "2000–2024"],
unit_t02: ["mm/yil; 2040 yoğini baza davrining foizi", "мм/йил; 2040 ёғини база даврининг фоизи", "mm/jıl; 2040 jawını baza dáwiriniń procenti", "мм/год; осадки 2040 года — процент базового периода", "mm/year; 2040 precipitation as percent of baseline"],
unit_km3_pct: ["km³/yil va havza oqimining foizi", "км³/йил ва ҳавза оқимининг фоизи", "km³/jıl hám basseyn aǵımınıń procenti", "км³/год и процент стока бассейна", "km³/year and percent of basin runoff"],
unit_t08: ["Oqim manbai foizi; örtaça oqim m³/s; prognoz özgarişi foiz", "Оқим манбаи фоизи; ўртача оқим м³/с; прогноз ўзгариши фоиз", "Aǵım deregi procenti; ortasha aǵım m³/s; prognoz ózgerisi procent", "Процент источника притока; средний расход м³/с; прогнозное изменение в процентах", "Inflow-source percent; mean flow m³/s; forecast change in percent"],
unit_pct_irrigated: ["Suğoriladigan yerning foizi", "Суғориладиган ернинг фоизи", "Suwǵarılatuǵın jerdiń procenti", "Процент орошаемых земель", "Percent of irrigated land"],
unit_evi_year_inferred: ["EVI/yil (birlik bosilmagan, xulosa qilingan)", "EVI/йил (бирлик босилмаган, хулоса қилинган)", "EVI/jıl (birlik basılmaǵan, juwmaq qılınǵan)", "EVI/год (единица не напечатана, выведена)", "EVI/year (unit not printed, inferred)"],
unit_ha_pct_cropland: ["Gektar va ekin yerining foizi", "Гектар ва экин ерининг фоизи", "Gektar hám egin jeriniń procenti", "Гектары и процент пашни", "Hectares and percent of cropland"],
unit_t1314: ["Yaylov ming gektar; degradatsiya gektar va foiz", "Яйлов минг гектар; деградация гектар ва фоиз", "Jaylaw mıń gektar; degradaciya gektar hám procent", "Пастбища — тыс. га; деградация — гектары и проценты", "Pasture in thousand hectares; degradation in hectares and percent"],
unit_thousand_ha_pct: ["Ming gektar va foiz", "Минг гектар ва фоиз", "Mıń gektar hám procent", "Тыс. га и проценты", "Thousand hectares and percent"],
unit_evi_year: ["EVI/yil", "EVI/йил", "EVI/jıl", "EVI/год", "EVI/year"],
unit_ha_pct_region: ["Gektar va hudud maydonining foizi", "Гектар ва ҳудуд майдонининг фоизи", "Gektar hám aymaq maydanınıń procenti", "Гектары и процент площади региона", "Hectares and percent of region area"],
unit_ha_pct: ["Gektar va foiz", "Гектар ва фоиз", "Gektar hám procent", "Гектары и проценты", "Hectares and percent"],
unit_evi_year_assumed: ["EVI/yil deb olingan (birlik bosilmagan)", "EVI/йил деб олинган (бирлик босилмаган)", "EVI/jıl dep alınǵan (birlik basılmaǵan)", "Принято EVI/год (единица не напечатана)", "EVI/year assumed (unit not printed)"],
unit_evi_10y: ["10 yilda örtaça EVI ösişi", "10 йилда ўртача EVI ўсиши", "10 jılda ortasha EVI ósiwi", "Средний рост EVI за 10 лет", "Mean EVI growth per 10 years"],
unit_years: ["Yil (takrorlaniş davri)", "Йил (такрорланиш даври)", "Jıl (tákirarlanıw dáwiri)", "Годы (период повторяемости)", "Years (recurrence period)"],
t02_title: ["Iqlim körsatkiçlari trendi: yoğin, suv defitsiti va qor", "Иқлим кўрсаткичлари тренди: ёғин, сув дефицити ва қор", "Klimat kórsetkishleri trendi: jawın, suw deficiti hám qar", "Тренды климатических показателей: осадки, водный дефицит и снег", "Climate indicator trends: precipitation, water deficit and snow"],
t02_context: ["Har bir körsatkiç uçun mamlakat örtaçasi hamda eng yuqori va eng past hududiy qiymatlar berilgan; barça hududlar körsatilmagan.", "Ҳар бир кўрсаткич учун мамлакат ўртачаси ҳамда энг юқори ва энг паст ҳудудий қийматлар берилган; барча ҳудудлар кўрсатилмаган.", "Hár bir kórsetkish ushın mámleket ortashası hám eń joqarı hám eń tómen aymaqlıq mánisler berilgen; barlıq aymaqlar kórsetilmegen.", "Для каждого показателя даны среднее по стране и максимальные и минимальные региональные значения; не все регионы показаны.", "For each indicator the national mean and the highest and lowest regional values are given; not all regions are shown."],
t02_caveat: ["Harorat qatorlari ekologik doiradan taşqarida bolgani uçun kiritilmagan. 1990–2024 qor qatorida eng yuqori va eng past ustunlar bosilganida almaşganday körinadi; qiymatlar özgarmagan va † bilan belgilangan. 2040 qiymati taxminan 100 km aniqlikdagi modellaştirilgan baho, hududiy kontekst xolos.", "Ҳарорат қаторлари экологик доирадан ташқарида болгани учун киритилмаган. 1990–2024 қор қаторида энг юқори ва энг паст устунлар босилганида алмашгандай кўринади; қийматлар ўзгармаган ва † билан белгиланган. 2040 қиймати тахминан 100 км аниқликдаги моделлаштирилган баҳо, ҳудудий контекст холос.", "Temperatura qatarları ekologiyalıq sheńberden tısqarı bolǵanı ushın kirgizilmegen. 1990–2024 qar qatarında eń joqarı hám eń tómen baǵanalar basılǵanda almasqanday kórinedi; mánisler ózgermegen hám † menen belgilengen. 2040 mánisi shama menen 100 km anıqlıqtı modellestirilgen baha, aymaqlıq kontekst ǵana.", "Строки температуры не включены как вне экологического охвата. В снежной строке 1990–2024 столбцы максимума и минимума как напечатано выглядят переставленными; значения не изменены и отмечены †. Значение 2040 года — модельная оценка с разрешением около 100 км, только региональный контекст.", "Temperature rows are excluded as outside the ecological scope. In the 1990–2024 snow row the maximum and minimum columns appear reversed as printed; values are unchanged and marked †. The 2040 value is a modelled estimate at about 100 km resolution, regional context only."],
t06_title: ["Orol havzasida sirt oqimining şakllanişi", "Орол ҳавзасида сирт оқимининг шаклланиши", "Aral basseyninde bet aǵımınıń qáliplesiwi", "Формирование поверхностного стока в бассейне Аральского моря", "Surface runoff formation in the Aral Sea basin"],
t06_context: ["Har bir mamlakatning Amudaryo, Sirdaryo va ikkala daryo böyiça oqim şakllantirişi körsatilgan.", "Ҳар бир мамлакатнинг Амударё, Сирдарё ва иккала дарё бўйича оқим шакллантириши кўрсатилган.", "Hár bir mámlekettiń Ámiwdárya, Sırdárya hám eki dárya boyınsha aǵım qáliplestiriwi kórsetilgen.", "Показано формирование стока каждой страной по Амударье, Сырдарье и двум рекам вместе.", "Runoff formation by each country is shown for the Amu Darya, the Syr Darya and the two rivers together."],
t06_caveat: ["Çiziqça mamlakat şu havzada oqim şakllantirmasligini bildiradi — nol emas. Davr körsatilmagan. Bu oqim şakllanişi, suv oliş yoki taqsimot emas.", "Чизиқча мамлакат шу ҳавзада оқим шакллантирмаслигини билдиради — нол эмас. Давр кўрсатилмаган. Бу оқим шаклланиши, сув олиш ёки тақсимот эмас.", "Sızıqsha mámleket usı basseyinde aǵım qáliplestirmeytuǵının bildiredi — nol emes. Dáwir kórsetilmegen. Bul aǵım qáliplesiwi, suw alıw yaki bólistiriw emes.", "Тире означает, что страна не формирует сток в этом бассейне, — не ноль. Период не указан. Это формирование стока, а не забор или распределение воды.", "A dash means the country does not form runoff in that basin — not zero. The period is not stated. This is runoff formation, not withdrawal or allocation."],
t08_title: ["Suv omborlariga oqim manbalari va kamayiş prognozi", "Сув омборларига оқим манбалари ва камайиш прогнози", "Suw saqlaǵıshlarına aǵım derekleri hám kemeyiw prognozi", "Источники притока в водохранилища и прогноз его снижения", "Reservoir inflow sources and forecast decline"],
t08_context: ["Tört yirik suv ombori uçun muzlik, qor, yomğir va yer osti suvi uluşlari, örtaça oqim hamda iqlim özgarişi bilan boğliq eng katta kamayiş prognozi berilgan.", "Тўрт йирик сув омбори учун музлик, қор, ёмғир ва ер ости суви улушлари, ўртача оқим ҳамда иқлим ўзгариши билан боғлиқ энг катта камайиш прогнози берилган.", "Tórt iri suw saqlaǵıshı ushın muzlıq, qar, jawın hám jer astı suwı úlesleri, ortasha aǵım hám klimat ózgerisi menen baylanıslı eń úlken kemeyiw prognozi berilgen.", "Для четырёх крупных водохранилищ даны доли ледников, снега, дождя и подземных вод, средний расход и прогноз максимального снижения, связанного с изменением климата.", "For four large reservoirs, glacier, snow, rain and groundwater shares, mean flow and the forecast maximum decline linked to climate change are given."],
t08_caveat: ["Prognoz eng katta özgariş sifatida bosilgan; baza davri va ssenariy körsatilmagan. Suv omborlari Markaziy Osiyodagi nomlangan inşootlar, tuman qiymati emas.", "Прогноз энг катта ўзгариш сифатида босилган; база даври ва ссенарий кўрсатилмаган. Сув омборлари Марказий Осиёдаги номланган иншоотлар, туман қиймати эмас.", "Prognoz eń úlken ózgeris sıpatında basılǵan; baza dáwiri hám scenariy kórsetilmegen. Suw saqlaǵıshları Oraylıq Aziyadaǵı atalǵan qurılıslar, rayon mánisi emes.", "Прогноз напечатан как максимальное изменение; базовый период и сценарий не указаны. Водохранилища — именованные сооружения Центральной Азии, а не районные значения.", "The forecast is printed as maximum change; baseline period and scenario are not stated. The reservoirs are named Central Asian structures, not district values."],
t09_title: ["Suğoriladigan yerlarda tuproq şörlanişi", "Суғориладиган ерларда тупроқ шўрланиши", "Suwǵarılatuǵın jerlerde topıraq duzlanıwı", "Засоление почв на орошаемых землях", "Soil salinity on irrigated land"],
t09_context: ["Şörlanmagan, kuçsiz, örta va kuçli şörlangan yerlar suğoriladigan yerning uluşi sifatida berilgan.", "Шўрланмаган, кучсиз, ўрта ва кучли шўрланган ерлар суғориладиган ернинг улуши сифатида берилган.", "Duzlanbaǵan, kúshsiz, orta hám kúshli duzlanǵan jerler suwǵarılatuǵın jerdiń úlesi sıpatında berilgen.", "Незасоленные, слабо, средне и сильно засоленные земли даны как доли орошаемых земель.", "Non-saline, weakly, medium and strongly saline land are given as shares of irrigated land."],
t09_caveat: ["Yil körsatilmagan; maxraj suğoriladigan yer. Toşkent — hudud, şahar qatori yöq. Ekologik doira sababli qişloq xöjaligi yeridagi suğoriladigan yer uluşi ustuni körsatilmaydi; CSVda saqlanadi.", "Йил кўрсатилмаган; махраж суғориладиган ер. Тошкент — ҳудуд, шаҳар қатори йўқ. Экологик доира сабабли қишлоқ хўжалиги еридаги суғориладиган ер улуши устуни кўрсатилмайди; CSVда сақланади.", "Jıl kórsetilmegen; bólim suwǵarılatuǵın jer. Tashkent — aymaq, qala qatarı joq. Ekologiyalıq sheńber sebepli awıl xojalıǵı jerindegi suwǵarılatuǵın jer úlesi baǵanası kórsetilmeydi; CSVda saqlanadı.", "Год не указан; знаменатель — орошаемые земли. Ташкент — регион, строки города нет. По экологическому охвату столбец доли орошаемых земель в сельскохозяйственных землях не показывается; в CSV он сохраняется.", "The year is not stated; the denominator is irrigated land. Tashkent is the region, with no city row. For ecological scope, the column for irrigated share of agricultural land is not shown; it remains in the CSV."],
t10_title: ["Yer qoplami sinflari böyiça EVI trendi", "Ер қоплами синфлари бўйича EVI тренди", "Jer qaplamı klassları boyınsha EVI trendi", "Тренд EVI по классам земельного покрова", "EVI trend by land-cover class"],
t10_context: ["Har bir hudud uçun yetti ekologik yer qoplami sinfining EVI trendi körsatilgan.", "Ҳар бир ҳудуд учун етти экологик ер қоплами синфининг EVI тренди кўрсатилган.", "Hár bir aymaq ushın jeti ekologiyalıq jer qaplamı klassınıń EVI trendi kórsetilgen.", "Для каждого региона показан тренд EVI семи экологических классов земельного покрова.", "For each region the EVI trend of seven ecological land-cover classes is shown."],
t10_caveat: ["Birlik bosilmagan va EVI/yil deb xulosa qilingan. Bosilgan nol sinf yöqligi yoki nol trend ekanini ajratmaydi va † bilan belgilanadi. Ekologik doira sababli qurilgan hududlar sinfi körsatilmaydi; CSVda saqlanadi.", "Бирлик босилмаган ва EVI/йил деб хулоса қилинган. Босилган нол синф йўқлиги ёки нол тренд эканини ажратмайди ва † билан белгиланади. Экологик доира сабабли қурилган ҳудудлар синфи кўрсатилмайди; CSVда сақланади.", "Birlik basılmaǵan hám EVI/jıl dep juwmaq qılınǵan. Basılǵan nol klass joqlıǵı yaki nol trend ekenin ajıratpaydı hám † menen belgilenedi. Ekologiyalıq sheńber sebepli qurılǵan aymaqlar klassı kórsetilmeydi; CSVda saqlanadı.", "Единица не напечатана и выведена как EVI/год. Напечатанный ноль не различает отсутствие класса и нулевой тренд и отмечается †. По экологическому охвату класс застроенных территорий не показывается; в CSV он сохраняется.", "The unit is not printed and is inferred as EVI/year. A printed zero does not distinguish an absent class from a zero trend and is marked †. For ecological scope, the built-up territories class is not shown; it remains in the CSV."],
t1112_title: ["Ekin yerlarida birlamçi mahsulot degradatsiyasi", "Экин ерларида бирламчи маҳсулот деградацияси", "Egin jerlerinde birlemshi ónim degradaciyası", "Деградация первичной продукции на пашне", "Primary-production degradation on cropland"],
t1112_context: ["Kuçsiz, örta va kuçli manfiy birlamçi mahsulot trendi sinflari gektar va ekin yeri foizida berilgan.", "Кучсиз, ўрта ва кучли манфий бирламчи маҳсулот тренди синфлари гектар ва экин ери фоизида берилган.", "Kúshsiz, orta hám kúshli teris birlemshi ónim trendi klassları gektar hám egin jeri procentinde berilgen.", "Классы слабого, среднего и сильного отрицательного тренда первичной продукции даны в гектарах и процентах пашни.", "Weak, medium and strong negative primary-production trend classes are given in hectares and percent of cropland."],
t1112_caveat: ["Sinflar trendga asoslangan ekologik holat, ekin maydoni uluşi emas. Toşkent — hudud.", "Синфлар трендга асосланган экологик ҳолат, экин майдони улуши эмас. Тошкент — ҳудуд.", "Klasslar trendke tiykarlanǵan ekologiyalıq jaǵday, egin maydanı úlesi emes. Tashkent — aymaq.", "Классы — экологическое состояние по тренду, а не доля площади пашни. Ташкент — регион.", "The classes are trend-based ecological state, not a cropland-area share. Tashkent is the region."],
t1314_title: ["Yaylovlarda birlamçi mahsulot degradatsiyasi", "Яйловларда бирламчи маҳсулот деградацияси", "Jaylawlarda birlemshi ónim degradaciyası", "Деградация первичной продукции на пастбищах", "Primary-production degradation on pasture"],
t1314_context: ["Kuçsiz, örta va kuçli manfiy birlamçi mahsulot trendi sinflari yaylovlar uçun berilgan.", "Кучсиз, ўрта ва кучли манфий бирламчи маҳсулот тренди синфлари яйловлар учун берилган.", "Kúshsiz, orta hám kúshli teris birlemshi ónim trendi klassları jaylawlar ushın berilgen.", "Классы слабого, среднего и сильного отрицательного тренда первичной продукции даны для пастбищ.", "Weak, medium and strong negative primary-production trend classes are given for pasture."],
t1314_caveat: ["Yaylov maydoni ming gektarda, degradatsiya gektarda bosilgan; hosila gektar körsatilmaydi. Ayrim hududlarda sinflar yiğindisi 97,1–101,8 foiz — maxraj nomuvofiqligi saqlangan, qayta normallaştirilmagan va † bilan belgilangan.", "Яйлов майдони минг гектарда, деградация гектарда босилган; ҳосила гектар кўрсатилмайди. Айрим ҳудудларда синфлар йиғиндиси 97,1–101,8 фоиз — махраж номувофиқлиги сақланган, қайта нормаллаштирилмаган ва † билан белгиланган.", "Jaylaw maydanı mıń gektarda, degradaciya gektarda basılǵan; tuwındı gektar kórsetilmeydi. Ayrım aymaqlarda klasslar jıyındısı 97,1–101,8 procent — bólim sáykessizligi saqlanǵan, qayta normallastırılmaǵan hám † menen belgilengen.", "Площадь пастбищ напечатана в тыс. га, деградация — в гектарах; производные гектары не показываются. В отдельных регионах сумма классов 97,1–101,8 процента — несогласованность знаменателя сохранена, не перенормирована и отмечена †.", "Pasture area is printed in thousand hectares and degradation in hectares; derived hectares are not shown. In some regions the classes sum to 97.1–101.8 percent — the denominator inconsistency is preserved, not renormalised, and marked †."],
t15_title: ["Degradatsiyalangan yaylovlar: dala bahosi", "Деградацияланган яйловлар: дала баҳоси", "Degradaciyalanǵan jaylawlar: dala bahası", "Деградированные пастбища: полевая оценка", "Degraded pasture: field assessment"],
t15_context: ["Yetti hudud uçun yaylov maydoni, degradatsiyalangan maydon, uning uluşi va mahsuldorlik pasayişi berilgan.", "Етти ҳудуд учун яйлов майдони, деградацияланган майдон, унинг улуши ва маҳсулдорлик пасайиши берилган.", "Jeti aymaq ushın jaylaw maydanı, degradaciyalanǵan maydan, onıń úlesi hám ónimdarlıq tómenlewi berilgen.", "Для семи регионов даны площадь пастбищ, деградированная площадь, её доля и снижение продуктивности.", "For seven regions, pasture area, degraded area, its share and productivity decline are given."],
t15_caveat: ["Faqat yetti hudud; jami faqat şularni qamraydi, butun mamlakatni emas. Qaşqadaryo uluşi, jami degradatsiyalangan maydon va mahsuldorlik jamisi bosilganida nomuvofiq; özgarmagan va † bilan belgilangan. Dala bahosi masofadan zondlaş jadvallari bilan tögridan-töğri soliştirilmaydi.", "Фақат етти ҳудуд; жами фақат шуларни қамрайди, бутун мамлакатни эмас. Қашқадарё улуши, жами деградацияланган майдон ва маҳсулдорлик жамиси босилганида номувофиқ; ўзгармаган ва † билан белгиланган. Дала баҳоси масофадан зондлаш жадваллари билан тўгридан-тўғри солиштирилмайди.", "Tek jeti aymaq; jámi tek solardı qamtıydı, pútkil mámleketti emes. Qashqadárya úlesi, jámi degradaciyalanǵan maydan hám ónimdarlıq jámisi basılǵanda sáykes emes; ózgermegen hám † menen belgilengen. Dala bahası aralıqtan zondlaw kesteleri menen tuwrıdan-tuwrı salıstırılmaydı.", "Только семь регионов; итог охватывает только их, а не всю страну. Доля Кашкадарьи, итог деградированной площади и итог продуктивности как напечатано несогласованны; не изменены и отмечены †. Полевая оценка напрямую не сопоставима с таблицами дистанционного зондирования.", "Only seven regions; the total covers those alone, not the whole country. The Kashkadarya share, degraded-area total and productivity total are inconsistent as printed; unchanged and marked †. Field assessment is not directly comparable with the remote-sensing tables."],
t16_title: ["Yaylov ösimlik turlari böyiça EVI trendi", "Яйлов ўсимлик турлари бўйича EVI тренди", "Jaylaw ósimlik túrleri boyınsha EVI trendi", "Тренд EVI по типам пастбищной растительности", "EVI trend by pasture vegetation type"],
t16_context: ["27 ösimlik turi manbada berilgan tartibda, eng manfiy trenddan eng musbatga qarab körsatilgan.", "27 ўсимлик тури манбада берилган тартибда, энг манфий тренддан энг мусбатга қараб кўрсатилган.", "27 ósimlik túri derekte berilgen tártipte, eń teris trendten eń ońǵa qaray kórsetilgen.", "27 типов растительности показаны в порядке источника, от самого отрицательного тренда к самому положительному.", "27 vegetation types are shown in source order, from the most negative trend to the most positive."],
t16_caveat: ["Davr körsatilmagan; tartib manbadagiça saqlangan. Mahalliy nomlar va aniqlaşi kerak bölgan turlar şunday qoldirilgan.", "Давр кўрсатилмаган; тартиб манбадагича сақланган. Маҳаллий номлар ва аниқлаши керак бўлган турлар шундай қолдирилган.", "Dáwir kórsetilmegen; tártip derekteginshe saqlanǵan. Jergilikli atlar hám anıqlanıwı kerek bolǵan túrler solay qaldırılǵan.", "Период не указан; порядок сохранён как в источнике. Местные названия и виды, требующие уточнения, оставлены как есть.", "The period is not stated; source order is preserved. Local names and types needing clarification are left as they are."],
t17_title: ["Yopiq örmon maydoni, 2000 va 2010", "Ёпиқ ўрмон майдони, 2000 ва 2010", "Jabıq orman maydanı, 2000 hám 2010", "Площадь сомкнутого леса, 2000 и 2010", "Closed forest area, 2000 and 2010"],
t17_context: ["Qoplama 10 foizdan yuqori bolgan örmon maydoni va hudud maydonidagi uluşi ikki yil uçun berilgan; özgariş ustunlari hosila.", "Қоплама 10 фоиздан юқори болган ўрмон майдони ва ҳудуд майдонидаги улуши икки йил учун берилган; ўзгариш устунлари ҳосила.", "Qaplama 10 procentten joqarı bolǵan orman maydanı hám aymaq maydanındaǵı úlesi eki jıl ushın berilgen; ózgeris baǵanaları tuwındı.", "Площадь леса с покрытием выше 10 процентов и её доля в площади региона даны за два года; столбцы изменения производные.", "Forest area with canopy above 10 percent and its share of region area are given for two years; the change columns are derived."],
t17_caveat: ["Samarqandning 2000-yil qiymati Qaşqadaryo qiymatini takrorlaydi va öz uluşiga mos kelmaydi — şubhali nusxa deb saqlangan va † bilan belgilangan. Toşkent şahri qatori yöq; Toşkent hudud sifatida berilgan.", "Самарқанднинг 2000-йил қиймати Қашқадарё қийматини такрорлайди ва ўз улушига мос келмайди — шубҳали нусха деб сақланган ва † билан белгиланган. Тошкент шаҳри қатори йўқ; Тошкент ҳудуд сифатида берилган.", "Samarqandtıń 2000-jıl mánisi Qashqadárya mánisin tákirarlaydı hám óz úlesine sáykes kelmeydi — gúmanlı nusqa dep saqlanǵan hám † menen belgilengen. Tashkent qalası qatarı joq; Tashkent aymaq sıpatında berilgen.", "Значение Самарканда за 2000 год повторяет значение Кашкадарьи и не соответствует собственной доле — сохранено как сомнительное дублирование и отмечено †. Строки города Ташкента нет; Ташкент дан как регион.", "Samarkand in 2000 duplicates the Kashkadarya value and contradicts its own share — preserved as a suspected duplicate and marked †. There is no Tashkent city row; Tashkent is the region."],
t18_title: ["Örmon va butazorlarda birlamçi mahsulot degradatsiyasi", "Ўрмон ва бутазорларда бирламчи маҳсулот деградацияси", "Orman hám putalıqlarda birlemshi ónim degradaciyası", "Деградация первичной продукции на лесных землях и кустарниках", "Primary-production degradation on forest and shrubland"],
t18_context: ["Örmon va butazor maydoni hamda kuçsiz, örta va kuçli degradatsiya sinflarining foizlari berilgan.", "Ўрмон ва бутазор майдони ҳамда кучсиз, ўрта ва кучли деградация синфларининг фоизлари берилган.", "Orman hám putalıq maydanı hám kúshsiz, orta hám kúshli degradaciya klasslarınıń procentleri berilgen.", "Даны площадь леса и кустарников и проценты классов слабой, средней и сильной деградации.", "Forest and shrubland area and the percentages of weak, medium and strong degradation classes are given."],
t18_caveat: ["Maydonga saksovul va butazor kiradi, şuning uçun 17-jadvaldagi yopiq örmon bilan soliştirilmaydi. Hududiy foizlar butun son, mamlakat qatori ikki xona aniqlikda bosilgan; aniqlik saqlangan.", "Майдонга саксовул ва бутазор киради, шунинг учун 17-жадвалдаги ёпиқ ўрмон билан солиштирилмайди. Ҳудудий фоизлар бутун сон, мамлакат қатори икки хона аниқликда босилган; аниқлик сақланган.", "Maydanǵa seksewil hám putalıq kiredi, sonlıqtan 17-kestedegi jabıq orman menen salıstırılmaydı. Aymaqlıq procentler pútkil san, mámleket qatarı eki xana anıqlıqta basılǵan; anıqlıq saqlanǵan.", "Площадь включает саксаул и кустарники, поэтому не сопоставима с сомкнутым лесом таблицы 17. Региональные проценты напечатаны целыми числами, строка страны — с двумя знаками; точность сохранена.", "The area includes saxaul and shrubland, so it is not comparable with closed forest in Table 17. Regional percentages are printed as whole numbers and the national row to two decimals; precision is preserved."],
t19_title: ["Örmon turlari böyiça EVI trendi", "Ўрмон турлари бўйича EVI тренди", "Orman túrleri boyınsha EVI trendi", "Тренд EVI по типам лесов", "EVI trend by forest type"],
t19_context: ["Toqqiz örmon turi uçun örtaça EVI trendi manbadagi tartibda körsatilgan.", "Тоққиз ўрмон тури учун ўртача EVI тренди манбадаги тартибда кўрсатилган.", "Toǵız orman túri ushın ortasha EVI trendi derektegi tártipte kórsetilgen.", "Для девяти типов лесов средний тренд EVI показан в порядке источника.", "Mean EVI trend for nine forest types is shown in source order."],
t19_caveat: ["Birlik bosilmagan; EVI/yil deb olingan. Ikkita öxşaş buta toifasining farqi jadvalda aniqlanmagan va ikkalasi ham saqlangan.", "Бирлик босилмаган; EVI/йил деб олинган. Иккита ўхшаш бута тоифасининг фарқи жадвалда аниқланмаган ва иккаласи ҳам сақланган.", "Birlik basılmaǵan; EVI/jıl dep alınǵan. Eki uqsas puta toparınıń parqı kestede anıqlanbaǵan hám ekewi de saqlanǵan.", "Единица не напечатана; принято EVI/год. Различие двух похожих кустарниковых категорий в таблице не определено, и обе сохранены.", "The unit is not printed; EVI/year is assumed. The distinction between two similar shrub categories is undefined in the table, and both are kept."],
t20_title: ["Qöriqlanadigan hududlarda EVI trendi", "Қўриқланадиган ҳудудларда EVI тренди", "Qorǵalatuǵın aymaqlarda EVI trendi", "Тренд EVI на охраняемых территориях", "EVI trend in protected areas"],
t20_context: ["58 nomlangan hudud va zona uçun 10 yildagi örtaça EVI ösişi, hudud böyiça bosilgan guruhlaşda berilgan.", "58 номланган ҳудуд ва зона учун 10 йилдаги ўртача EVI ўсиши, ҳудуд бўйича босилган гуруҳлашда берилган.", "58 atalǵan aymaq hám zona ushın 10 jıldaǵı ortasha EVI ósiwi, aymaq boyınsha basılǵan toparlawda berilgen.", "Для 58 именованных территорий и зон средний рост EVI за 10 лет дан в напечатанной группировке по регионам.", "For 58 named areas and zones, mean EVI growth per 10 years is given in the printed regional grouping."],
t20_caveat: ["Birlik 10 yilga, yilga emas. Zonalar alohida qatorlar. Taxminan 11 qatorda hudud guruhlaşi xato körinadi; bosilganiça saqlangan va † bilan belgilangan. Yaşillik bioxilma-xillik ölçovi emas.", "Бирлик 10 йилга, йилга эмас. Зоналар алоҳида қаторлар. Тахминан 11 қаторда ҳудуд гуруҳлаши хато кўринади; босилганича сақланган ва † билан белгиланган. Яшиллик биохилма-хиллик ўлчови эмас.", "Birlik 10 jılǵa, jılǵa emes. Zonalar bólek qatarlar. Shama menen 11 qatarda aymaq toparlawı qáte kórinedi; basılǵanınsha saqlanǵan hám † menen belgilengen. Jasıl biohár túrlilik ólshewi emes.", "Единица — за 10 лет, а не за год. Зоны — отдельные строки. Примерно в 11 строках группировка по регионам выглядит ошибочной; сохранена как напечатано и отмечена †. Зелёность — не мера биоразнообразия.", "The unit is per 10 years, not per year. Zones are separate rows. Regional grouping looks faulty in about 11 rows; preserved as printed and marked †. Greenness is not a biodiversity measure."],
t21_title: ["Şaharlar böyiça seysmik intensivlik va takrorlaniş", "Шаҳарлар бўйича сейсмик интенсивлик ва такрорланиш", "Qalalar boyınsha seysmikalıq intensivlik hám tákirarlanıw", "Сейсмическая интенсивность и повторяемость по городам", "Seismic intensity and recurrence by city"],
t21_context: ["10 şahar uçun MSK-64 intensivligi 7–10 böyiça takrorlaniş davri körsatilgan.", "10 шаҳар учун MSK-64 интенсивлиги 7–10 бўйича такрорланиш даври кўрсатилган.", "10 qala ushın MSK-64 intensivligi 7–10 boyınsha tákirarlanıw dáwiri kórsetilgen.", "Для 10 городов показан период повторяемости по интенсивности MSK-64 от 7 до 10.", "For 10 cities the recurrence period is shown by MSK-64 intensity from 7 to 10."],
t21_caveat: ["Çiziqça takrorlaniş davri berilmaganini bildiradi, nol ham, xavf yöqligi ham emas. 1000 dan katta qiymat matn sifatida saqlangan. Şaharlar tuman emas; davr ehtimollikka aylantirilmagan.", "Чизиқча такрорланиш даври берилмаганини билдиради, нол ҳам, хавф йўқлиги ҳам эмас. 1000 дан катта қиймат матн сифатида сақланган. Шаҳарлар туман эмас; давр эҳтимолликка айлантирилмаган.", "Sızıqsha tákirarlanıw dáwiri berilmegenin bildiredi, nol de, qáwip joqlıǵı da emes. 1000 nan úlken mánis tekst sıpatında saqlanǵan. Qalalar rayon emes; dáwir itimallıqqa aylandırılmaǵan.", "Тире означает, что период повторяемости не дан, — не ноль и не отсутствие опасности. Значение больше 1000 сохранено как текст. Города — не районы; период не пересчитывается в вероятность.", "A dash means no recurrence period is given — not zero and not absence of hazard. The greater-than-1000 value is kept as text. Cities are not districts; periods are not converted into probabilities."],
col_indicator: ["Körsatkiç", "Кўрсаткич", "Kórsetkish", "Показатель", "Indicator"],
col_period: ["Davr", "Давр", "Dáwir", "Период", "Period"],
col_statistic: ["Statistik qiymat", "Статистик қиймат", "Statistik mánis", "Статистическое значение", "Statistic"],
col_geography: ["Geografiya", "География", "Geografiya", "География", "Geography"],
col_value: ["Qiymat", "Қиймат", "Mánis", "Значение", "Value"],
col_unit: ["Birlik", "Бирлик", "Birlik", "Единица", "Unit"],
col_country: ["Mamlakat", "Мамлакат", "Mámleket", "Страна", "Country"],
col_amu_volume: ["Amudaryo, km³/yil", "Амударё, км³/йил", "Ámiwdárya, km³/jıl", "Амударья, км³/год", "Amu Darya, km³/year"],
col_amu_share: ["Amudaryo uluşi, %", "Амударё улуши, %", "Ámiwdárya úlesi, %", "Доля Амударьи, %", "Amu Darya share, %"],
col_syr_volume: ["Sirdaryo, km³/yil", "Сирдарё, км³/йил", "Sırdárya, km³/jıl", "Сырдарья, км³/год", "Syr Darya, km³/year"],
col_syr_share: ["Sirdaryo uluşi, %", "Сирдарё улуши, %", "Sırdárya úlesi, %", "Доля Сырдарьи, %", "Syr Darya share, %"],
col_total_volume: ["Jami, km³/yil", "Жами, км³/йил", "Jámi, km³/jıl", "Всего, км³/год", "Total, km³/year"],
col_total_share: ["Jami uluş, %", "Жами улуш, %", "Jámi úles, %", "Общая доля, %", "Total share, %"],
col_reservoir: ["Suv ombori", "Сув омбори", "Suw saqlaǵıshı", "Водохранилище", "Reservoir"],
col_basin: ["Havza", "Ҳавза", "Basseyn", "Бассейн", "Basin"],
col_glacier: ["Muzlik, %", "Музлик, %", "Muzlıq, %", "Ледники, %", "Glacier, %"],
col_snow: ["Qor, %", "Қор, %", "Qar, %", "Снег, %", "Snow, %"],
col_rain: ["Yomğir, %", "Ёмғир, %", "Jawın, %", "Дождь, %", "Rain, %"],
col_groundwater: ["Yer osti suvi, %", "Ер ости суви, %", "Jer astı suwı, %", "Подземные воды, %", "Groundwater, %"],
col_mean_flow: ["Örtaça oqim, m³/s", "Ўртача оқим, м³/с", "Ortasha aǵım, m³/s", "Средний расход, м³/с", "Mean flow, m³/s"],
col_forecast_2021: ["Eng katta özgariş prognozi 2021–2030, %", "Энг катта ўзгариш прогнози 2021–2030, %", "Eń úlken ózgeris prognozı 2021–2030, %", "Прогноз максимального изменения 2021–2030, %", "Forecast maximum change 2021–2030, %"],
col_forecast_2041: ["Eng katta özgariş prognozi 2041–2050, %", "Энг катта ўзгариш прогнози 2041–2050, %", "Eń úlken ózgeris prognozı 2041–2050, %", "Прогноз максимального изменения 2041–2050, %", "Forecast maximum change 2041–2050, %"],
col_region: ["Hudud", "Ҳудуд", "Aymaq", "Регион", "Region"],
col_nonsaline: ["Şörlanmagan, %", "Шўрланмаган, %", "Duzlanbaǵan, %", "Незасоленные, %", "Non-saline, %"],
col_weakly_saline: ["Kuçsiz şörlangan, %", "Кучсиз шўрланган, %", "Kúshsiz duzlanǵan, %", "Слабо засоленные, %", "Weakly saline, %"],
col_medium_saline: ["Örta şörlangan, %", "Ўрта шўрланган, %", "Orta duzlanǵan, %", "Средне засоленные, %", "Medium saline, %"],
col_strongly_saline: ["Kuçli şörlangan, %", "Кучли шўрланган, %", "Kúshli duzlanǵan, %", "Сильно засоленные, %", "Strongly saline, %"],
col_cropland_area: ["Ekin yeri, ga", "Экин ери, га", "Egin jeri, ga", "Пашня, га", "Cropland, ha"],
col_pasture_area_thousand: ["Yaylov, ming ga", "Яйлов, минг га", "Jaylaw, mıń ga", "Пастбища, тыс. га", "Pasture, thousand ha"],
col_weak_ha: ["Kuçsiz, ga", "Кучсиз, га", "Kúshsiz, ga", "Слабая, га", "Weak, ha"],
col_medium_ha: ["Örta, ga", "Ўрта, га", "Orta, ga", "Средняя, га", "Medium, ha"],
col_strong_ha: ["Kuçli, ga", "Кучли, га", "Kúshli, ga", "Сильная, га", "Strong, ha"],
col_weak_pct: ["Kuçsiz, %", "Кучсиз, %", "Kúshsiz, %", "Слабая, %", "Weak, %"],
col_medium_pct: ["Örta, %", "Ўрта, %", "Orta, %", "Средняя, %", "Medium, %"],
col_strong_pct: ["Kuçli, %", "Кучли, %", "Kúshli, %", "Сильная, %", "Strong, %"],
col_degraded_thousand: ["Degradatsiyalangan, ming ga", "Деградацияланган, минг га", "Degradaciyalanǵan, mıń ga", "Деградированные, тыс. га", "Degraded, thousand ha"],
col_degraded_share: ["Degradatsiyalangan uluş, %", "Деградацияланган улуш, %", "Degradaciyalanǵan úles, %", "Доля деградированных, %", "Degraded share, %"],
col_productivity_decline: ["Mahsuldorlik pasayişi, %", "Маҳсулдорлик пасайиши, %", "Ónimdarlıq tómenlewi, %", "Снижение продуктивности, %", "Productivity decline, %"],
col_vegetation_type: ["Ösimlik turi", "Ўсимлик тури", "Ósimlik túri", "Тип растительности", "Vegetation type"],
col_evi_trend: ["EVI trendi", "EVI тренди", "EVI trendi", "Тренд EVI", "EVI trend"],
col_region_area: ["Hudud maydoni, ga", "Ҳудуд майдони, га", "Aymaq maydanı, ga", "Площадь региона, га", "Region area, ha"],
col_forest_2000: ["Yopiq örmon 2000, ga", "Ёпиқ ўрмон 2000, га", "Jabıq orman 2000, ga", "Сомкнутый лес 2000, га", "Closed forest 2000, ha"],
col_forest_2010: ["Yopiq örmon 2010, ga", "Ёпиқ ўрмон 2010, га", "Jabıq orman 2010, ga", "Сомкнутый лес 2010, га", "Closed forest 2010, ha"],
col_share_2000: ["Ulusi 2000, %", "Улуси 2000, %", "Úlesi 2000, %", "Доля 2000, %", "Share 2000, %"],
col_share_2010: ["Ulusi 2010, %", "Улуси 2010, %", "Úlesi 2010, %", "Доля 2010, %", "Share 2010, %"],
col_change_ha_derived: ["Özgariş, ga (hosila)", "Ўзгариш, га (ҳосила)", "Ózgeris, ga (tuwındı)", "Изменение, га (производное)", "Change, ha (derived)"],
col_change_pct_derived: ["Özgariş, % (hosila)", "Ўзгариш, % (ҳосила)", "Ózgeris, % (tuwındı)", "Изменение, % (производное)", "Change, % (derived)"],
col_forest_shrub_area: ["Örmon va butazor, ga", "Ўрмон ва бутазор, га", "Orman hám putalıq, ga", "Лес и кустарники, га", "Forest and shrubland, ha"],
col_forest_type: ["Örmon turi", "Ўрмон тури", "Orman túri", "Тип леса", "Forest type"],
col_protected_area: ["Qöriqlanadigan hudud", "Қўриқланадиган ҳудуд", "Qorǵalatuǵın aymaq", "Охраняемая территория", "Protected area"],
col_evi_10y: ["EVI ösişi, 10 yilda", "EVI ўсиши, 10 йилда", "EVI ósiwi, 10 jılda", "Рост EVI за 10 лет", "EVI growth per 10 years"],
col_city: ["Şahar", "Шаҳар", "Qala", "Город", "City"],
col_intensity_7: ["Intensivlik 7, yil", "Интенсивлик 7, йил", "Intensivlik 7, jıl", "Интенсивность 7, годы", "Intensity 7, years"],
col_intensity_8: ["Intensivlik 8, yil", "Интенсивлик 8, йил", "Intensivlik 8, jıl", "Интенсивность 8, годы", "Intensity 8, years"],
col_intensity_9: ["Intensivlik 9, yil", "Интенсивлик 9, йил", "Intensivlik 9, jıl", "Интенсивность 9, годы", "Intensity 9, years"],
col_intensity_10: ["Intensivlik 10, yil", "Интенсивлик 10, йил", "Intensivlik 10, jıl", "Интенсивность 10, годы", "Intensity 10, years"],
ind_precipitation_trend: ["Yoğin trendi", "Ёғин тренди", "Jawın trendi", "Тренд осадков", "Precipitation trend"],
ind_climatic_water_deficit_trend: ["Iqlimiy suv defitsiti trendi", "Иқлимий сув дефицити тренди", "Klimatlıq suw deficiti trendi", "Тренд климатического водного дефицита", "Climatic water deficit trend"],
ind_snow_cover_depth_trend: ["Qor qoplami qalinligi trendi", "Қор қоплами қалинлиги тренди", "Qar qaplamı qalıńlıǵı trendi", "Тренд мощности снежного покрова", "Snow-cover depth trend"],
ind_expected_precipitation_change_2040: ["2040-yilga kutilayotgan yoğin özgarişi", "2040-йилга кутилаётган ёғин ўзгариши", "2040-jılǵa kútilip atırǵan jawın ózgerisi", "Ожидаемое изменение осадков к 2040 году", "Expected precipitation change by 2040"],
stat_national_mean: ["Mamlakat örtaçasi", "Мамлакат ўртачаси", "Mámleket ortashası", "Среднее по стране", "National mean"],
stat_regional_maximum_as_printed: ["Hududiy eng yuqori (bosilganiça)", "Ҳудудий энг юқори (босилганича)", "Aymaqlıq eń joqarı (basılǵanınsha)", "Региональный максимум (как напечатано)", "Regional maximum (as printed)"],
stat_regional_minimum_as_printed: ["Hududiy eng past (bosilganiça)", "Ҳудудий энг паст (босилганича)", "Aymaqlıq eń tómen (basılǵanınsha)", "Региональный минимум (как напечатано)", "Regional minimum (as printed)"],
unit_mm_year: ["mm/yil", "мм/йил", "mm/jıl", "мм/год", "mm/year"],
unit_percent_baseline: ["Baza davrining foizi", "База даврининг фоизи", "Baza dáwiriniń procenti", "Процент базового периода", "Percent of baseline"],
geo_uzbekistan: ["Özbekiston", "Ўзбекистон", "Ózbekstan", "Узбекистан", "Uzbekistan"],
geo_tashkent_city: ["Toşkent şahri", "Тошкент шаҳри", "Tashkent qalası", "Город Ташкент", "Tashkent city"],
geo_total_listed: ["Körsatilgan hududlar jami", "Кўрсатилган ҳудудлар жами", "Kórsetilgen aymaqlar jámi", "Итого по указанным регионам", "Total of listed regions"],
country_uzbekistan: ["Özbekiston", "Ўзбекистон", "Ózbekstan", "Узбекистан", "Uzbekistan"],
country_tajikistan: ["Tojikiston", "Тожикистон", "Tájikstan", "Таджикистан", "Tajikistan"],
country_kyrgyzstan: ["Qirgiziston", "Қиргизистон", "Qırǵızstan", "Кыргызстан", "Kyrgyzstan"],
country_turkmenistan: ["Turkmaniston", "Туркманистон", "Túrkmenstan", "Туркменистан", "Turkmenistan"],
country_kazakhstan: ["Qozogiston", "Қозогистон", "Qazaqstan", "Казахстан", "Kazakhstan"],
country_afghanistan: ["Afğoniston", "Афғонистон", "Awǵanstan", "Афганистан", "Afghanistan"],
basin_amu: ["Amudaryo", "Амударё", "Ámiwdárya", "Амударья", "Amu Darya"],
basin_syr: ["Sirdaryo", "Сирдарё", "Sırdárya", "Сырдарья", "Syr Darya"],
basin_amu_vakhsh: ["Amudaryo (Vaxş)", "Амударё (Вахш)", "Ámiwdárya (Waxsh)", "Амударья (Вахш)", "Amu Darya (Vakhsh)"],
basin_syr_naryn: ["Sirdaryo (Norin)", "Сирдарё (Норин)", "Sırdárya (Narun)", "Сырдарья (Нарын)", "Syr Darya (Naryn)"],
basin_syr_karadarya: ["Sirdaryo havzasi (Qoradaryo)", "Сирдарё ҳавзаси (Қорадарё)", "Sırdárya basseyni (Qaradárya)", "Бассейн Сырдарьи (Карадарья)", "Syr Darya basin (Kara Darya)"],
basin_syr_chirchiq: ["Sirdaryo havzasi (Çirçiq)", "Сирдарё ҳавзаси (Чирчиқ)", "Sırdárya basseyni (Shırshıq)", "Бассейн Сырдарьи (Чирчик)", "Syr Darya basin (Chirchiq)"],
reservoir_nurek: ["Nurek suv ombori", "Нурек сув омбори", "Nurek suw saqlaǵıshı", "Нурекское водохранилище", "Nurek reservoir"],
reservoir_toktogul: ["Töqtagul suv ombori", "Тўқтагул сув омбори", "Toqtaǵul suw saqlaǵıshı", "Токтогульское водохранилище", "Toktogul reservoir"],
reservoir_andijan: ["Andijon suv ombori", "Андижон сув омбори", "Ándijan suw saqlaǵıshı", "Андижанское водохранилище", "Andijan reservoir"],
reservoir_charvak: ["Çorvoq suv ombori", "Чорвоқ сув омбори", "Sharwaq suw saqlaǵıshı", "Чарвакское водохранилище", "Charvak reservoir"],
lc_tree_vegetation: ["Daraxt ösimliklari", "Дарахт ўсимликлари", "Terek ósimlikleri", "Древесная растительность", "Tree vegetation"],
lc_shrub_vegetation: ["Buta ösimliklari", "Бута ўсимликлари", "Puta ósimlikleri", "Кустарниковая растительность", "Shrub vegetation"],
lc_grassland_vegetation: ["Öt ösimliklari", "Ўт ўсимликлари", "Shóp ósimlikleri", "Травянистая растительность", "Grassland vegetation"],
lc_cropland: ["Ekin yeri", "Экин ери", "Egin jeri", "Пашня", "Cropland"],
lc_bare_surface: ["Ösimliksiz sirt", "Ўсимликсиз сирт", "Ósimliksiz bet", "Незадернованная поверхность", "Bare surface"],
lc_water_bodies: ["Suv obʼektlari", "Сув объектлари", "Suw obektleri", "Водные объекты", "Water bodies"],
lc_wetlands: ["Suv-botqoq yerlari", "Сув-ботқоқ ерлари", "Suw-batpaq jerleri", "Водно-болотные угодья", "Wetlands"],
city_almalyk: ["Olmaliq", "Олмалиқ", "Almalıq", "Алмалык", "Almalyk"],
city_bukhara: ["Buxoro", "Бухоро", "Buxara", "Бухара", "Bukhara"],
city_fergana: ["Farğona", "Фарғона", "Farǵana", "Фергана", "Fergana"],
city_kokand: ["Qöqon", "Қўқон", "Qoqan", "Коканд", "Kokand"],
city_muruntau: ["Muruntov", "Мурунтов", "Murıntaw", "Мурунтау", "Muruntau"],
city_navoi: ["Navoiy", "Навоий", "Nawayi", "Навои", "Navoi"],
city_samarkand: ["Samarqand", "Самарқанд", "Samarqand", "Самарканд", "Samarkand"],
city_shargun: ["Şarğun", "Шарғун", "Sharǵun", "Шаргунь", "Shargun"],
city_tashkent: ["Toşkent", "Тошкент", "Tashkent", "Ташкент", "Tashkent"],
city_termez: ["Termiz", "Термиз", "Termiz", "Термез", "Termez"],
v16_01: ["Şuvoq jamoalari (Artemisia)", "Шувоқ жамоалари (Artemisia)", "Juwsan jámáátleri (Artemisia)", "Полынные сообщества (Artemisia)", "Wormwood communities (Artemisia)"],
v16_02: ["Isiriq jamoalari (Peganum harmala)", "Исириқ жамоалари (Peganum harmala)", "Ádiraspan jámáátleri (Peganum harmala)", "Гармальные сообщества (Peganum harmala)", "Harmala communities (Peganum harmala)"],
v16_03: ["Şağal yerlardagi şöra-efemer jamoalari", "Шағал ерлардаги шўра-эфемер жамоалари", "Shaǵal jerlerdegi sora-efemer jámáátleri", "Солянково-эфемерные сообщества на галечниках", "Saltwort-ephemeral communities on gravel"],
v16_04: ["Şöra-turli öt jamoalari", "Шўра-турли ўт жамоалари", "Sora-hár túrli shóp jámáátleri", "Солянково-разнотравные сообщества", "Saltwort-forb communities"],
v16_05: ["Mayda öt-ğalla-turli öt jamoalari", "Майда ўт-ғалла-турли ўт жамоалари", "Mayda shóp-dánli-hár túrli shóp jámáátleri", "Мелкотравно-злаково-разнотравные сообщества", "Small-grass, cereal and forb communities"],
v16_06: ["Oq saksovul jamoalari (Haloxylon persicum)", "Оқ саксовул жамоалари (Haloxylon persicum)", "Aq seksewil jámáátleri (Haloxylon persicum)", "Белосаксауловые сообщества (Haloxylon persicum)", "White saxaul communities (Haloxylon persicum)"],
v16_07: ["Arça siyrak örmonlari orasidagi turli öt-betaga jamoalari", "Арча сийрак ўрмонлари орасидаги турли ўт-бетага жамоалари", "Arsha siyrek ormanları arasındaǵı hár túrli shóp-betaga jámáátleri", "Разнотравно-типчаковые сообщества среди арчевых редколесий", "Forb-fescue communities among juniper open woodland"],
v16_08: ["Yirik öt-efemer jamoalari", "Йирик ўт-эфемер жамоалари", "Iri shóp-efemer jámáátleri", "Крупнотравно-эфемерные сообщества", "Tall-grass ephemeral communities"],
v16_09: ["Arça ekilgan yerlar orasidagi turli öt-ğalla jamoalari", "Арча экилган ерлар орасидаги турли ўт-ғалла жамоалари", "Arsha egilgen jerler arasındaǵı hár túrli shóp-dánli jámáátleri", "Разнотравно-злаковые сообщества среди арчевых насаждений", "Forb-cereal communities among juniper plantings"],
v16_10: ["Qamiş jamoalari (Phragmites)", "Қамиш жамоалари (Phragmites)", "Qamıs jámáátleri (Phragmites)", "Камышовые сообщества (Phragmites)", "Reed communities (Phragmites)"],
v16_11: ["Boyaliş jamoalari (Krascheninnikovia ceratoides)", "Боялиш жамоалари (Krascheninnikovia ceratoides)", "Boyalısh jámáátleri (Krascheninnikovia ceratoides)", "Боялышниковые сообщества (Krascheninnikovia ceratoides)", "Winterfat communities (Krascheninnikovia ceratoides)"],
v16_12: ["Turli öt jamoalari", "Турли ўт жамоалари", "Hár túrli shóp jámáátleri", "Разнотравные сообщества", "Forb communities"],
v16_13: ["Adir zonasidagi turli öt-şuvoq jamoalari", "Адир зонасидаги турли ўт-шувоқ жамоалари", "Adır zonasındaǵı hár túrli shóp-juwsan jámáátleri", "Разнотравно-шуваковые сообщества адырной зоны (предгорий)", "Forb-wormwood communities of the adyr foothill zone"],
v16_14: ["Pista siyrak örmonlaridagi turli öt jamoalari", "Писта сийрак ўрмонларидаги турли ўт жамоалари", "Piste siyrek ormanlarındaǵı hár túrli shóp jámáátleri", "Разнотравные сообщества в фисташковых редколесьях", "Forb communities in pistachio open woodland"],
v16_15: ["Butazorlar orasidagi turli öt jamoalari", "Бутазорлар орасидаги турли ўт жамоалари", "Putalıqlar arasındaǵı hár túrli shóp jámáátleri", "Разнотравные сообщества среди кустарниковых зарослей", "Forb communities among shrub thickets"],
v16_16: ["Singren jamoalari (mahalliy nom; turi aniqlaşi kerak)", "Сингрен жамоалари (маҳаллий ном; тури аниқлаши керак)", "Sińren jámáátleri (jergilikli at; túri anıqlanıwı kerek)", "Сингреновые сообщества (локальное название; вид уточняется)", "Singren communities (local name; species to be clarified)"],
v16_17: ["Şuvoq-turli öt jamoalari", "Шувоқ-турли ўт жамоалари", "Juwsan-hár túrli shóp jámáátleri", "Полынно-разнотравные сообщества", "Wormwood-forb communities"],
v16_18: ["Anabasis jamoalari (Anabasis; mahalliy «keyreuk»)", "Anabasis жамоалари (Anabasis; маҳаллий «кейреук»)", "Anabasis jámáátleri (Anabasis; jergilikli «keyreuk»)", "Анабазисовые сообщества (Anabasis; локальное «кейреук»)", "Anabasis communities (Anabasis; local name keyreuk)"],
v16_19: ["Çerkez jamoalari (Salsola arbuscula va yaqin turlar)", "Черкез жамоалари (Salsola arbuscula ва яқин турлар)", "Sherkez jámáátleri (Salsola arbuscula hám jaqın túrler)", "Черкезовые сообщества (Salsola arbuscula и близкие виды)", "Cherkez communities (Salsola arbuscula and related species)"],
v16_20: ["Juzğun jamoalari (Calligonum)", "Жузғун жамоалари (Calligonum)", "Júzgin jámáátleri (Calligonum)", "Джузгуновые сообщества (Calligonum)", "Calligonum communities (Calligonum)"],
v16_21: ["Bodomli turli öt-efemer jamoalari", "Бодомли турли ўт-эфемер жамоалари", "Badamlı hár túrli shóp-efemer jámáátleri", "Разнотравно-эфемерные сообщества с миндалём", "Forb-ephemeral communities with almond"],
v16_22: ["Erkak öt jamoalari (Agropyron/Elymus)", "Эркак ўт жамоалари (Agropyron/Elymus)", "Erkek shóp jámáátleri (Agropyron/Elymus)", "Житняковые сообщества (Agropyron/Elymus)", "Wheatgrass communities (Agropyron/Elymus)"],
v16_23: ["Yulğun jamoalari (Tamarix)", "Юлғун жамоалари (Tamarix)", "Jılǵın jámáátleri (Tamarix)", "Тамарисковые сообщества (Tamarix)", "Tamarisk communities (Tamarix)"],
v16_24: ["«Partak» ustun bolgan jamoalar (mahalliy çöl butaçasi; turi aniqlaşi kerak)", "«Партак» устун болган жамоалар (маҳаллий чўл бутачаси; тури аниқлаши керак)", "«Partaq» ústin bolǵan jámáátler (jergilikli shól putashası; túri anıqlanıwı kerek)", "Сообщества с доминированием «партака» (локальное пустынное кустарничковое растение; вид уточняется)", "Communities dominated by partak (local desert dwarf shrub; species to be clarified)"],
v16_25: ["Kostyor-turli öt jamoalari (Bromus)", "Костёр-турли ўт жамоалари (Bromus)", "Kostyor-hár túrli shóp jámáátleri (Bromus)", "Кострово-разнотравные сообщества (Bromus)", "Brome-forb communities (Bromus)"],
v16_26: ["Qora saksovul jamoalari (Haloxylon aphyllum)", "Қора саксовул жамоалари (Haloxylon aphyllum)", "Qara seksewil jámáátleri (Haloxylon aphyllum)", "Черносаксауловые сообщества (Haloxylon aphyllum)", "Black saxaul communities (Haloxylon aphyllum)"],
v16_27: ["Töqay örmonlaridagi turli öt jamoalari", "Тўқай ўрмонларидаги турли ўт жамоалари", "Toǵay ormanlarındaǵı hár túrli shóp jámáátleri", "Разнотравные сообщества в тугайных лесах", "Forb communities in tugai forests"],
f19_01: ["Saksovulzorlar", "Саксовулзорлар", "Seksewilzarlar", "Саксаульники", "Saxaul stands"],
f19_02: ["Buta jamoalari", "Бута жамоалари", "Puta jámáátleri", "Кустарниковые сообщества", "Shrub communities"],
f19_03: ["Butasimon jamoalar", "Бутасимон жамоалар", "Puta tárizli jámáátler", "Кустарниковидные сообщества", "Shrub-like communities"],
f19_04: ["Örmon fondi tarkibidagi şörlangan örmonsiz yerlar", "Ўрмон фонди таркибидаги шўрланган ўрмонсиз ерлар", "Orman fondı quramındaǵı duzlanǵan ormansız jerler", "Засоленные безлесные земли, входящие в состав лесного фонда", "Saline treeless land within the forest fund"],
f19_05: ["Ignabargli örmonlar", "Игнабаргли ўрмонлар", "Iyne japıraqlı ormanlar", "Хвойные леса", "Coniferous forests"],
f19_06: ["Aralaş örmonlar", "Аралаш ўрмонлар", "Aralas ormanlar", "Смешанные леса", "Mixed forests"],
f19_07: ["Mevali örmonlar", "Мевали ўрмонлар", "Miyweli ormanlar", "Плодовые", "Fruit forests"],
f19_08: ["Yongöq örmonlari", "Ёнгўқ ўрмонлари", "Jańǵaq ormanları", "Ореховые леса", "Walnut forests"],
f19_09: ["Bargli örmonlar (töqaylar)", "Баргли ўрмонлар (тўқайлар)", "Japıraqlı ormanlar (toǵaylar)", "Лиственные леса (тугаи)", "Broadleaved forests (tugai)"],
p20_01: ["«Priarale» milliy tabiat boği", "«Приарале» миллий табиат боғи", "«Priarale» milliy tábiyat baǵı", "Национальный природный парк «Приаралье»", "Priaralye National Nature Park"],
p20_02: ["Quyi Amudaryo davlat biosfera rezervati qöriqlaş zonasi (ilgari Baday-Töqay qöriqxonasi)", "Қуйи Амударё давлат биосфера резервати қўриқлаш зонаси (илгари Бадай-Тўқай қўриқхонаси)", "Tómengi Ámiwdárya mámleketlik biosfera rezervatı qorǵaw zonası (burın Baday-Toǵay qorıqxanası)", "Нижне-Амударьинский государственный биосферный резерват охранная зона (ранее Заповедник Бадай-Тугай)", "Lower Amu Darya State Biosphere Reserve protective zone (formerly Badai-Tugai Reserve)"],
p20_03: ["«Orolqum» milliy tabiat boği", "«Оролқум» миллий табиат боғи", "«Aralqum» milliy tábiyat baǵı", "Национальный природный парк «Аралкум»", "Aralkum National Nature Park"],
p20_04: ["Quyi Amudaryo davlat biosfera rezervati ötiş zonasi", "Қуйи Амударё давлат биосфера резервати ўтиш зонаси", "Tómengi Ámiwdárya mámleketlik biosfera rezervatı ótiw zonası", "Нижне-Амударьинский государственный биосферный резерват переходная зона", "Lower Amu Darya State Biosphere Reserve transition zone"],
p20_05: ["«Akpetki» davlat buyurtmaxonasi qöriqlaş zonasi", "«Акпетки» давлат буюртмахонаси қўриқлаш зонаси", "«Akpetki» mámleketlik buyırtpaxanası qorǵaw zonası", "Охранная зона государственного заказника «Акпетки»", "Protective zone of the Akpetki State Zakaznik"],
p20_06: ["«Barsakelmes» davlat buyurtmaxonasi", "«Барсакелмес» давлат буюртмахонаси", "«Barsakelmes» mámleketlik buyırtpaxanası", "Государственный заказник «Барсакельмес»", "Barsakelmes State Zakaznik"],
p20_07: ["«Janubiy Ustyurt» milliy tabiat boği xöjalik zonasi", "«Жанубий Устюрт» миллий табиат боғи хўжалик зонаси", "«Qubla Ústirt» milliy tábiyat baǵı xojalıq zonası", "Национальный природный парк «Южный Устюрт» хозяйственная зона", "Southern Ustyurt National Nature Park economic zone"],
p20_08: ["«Janubiy Ustyurt» milliy tabiat boği rekreatsiya zonasi", "«Жанубий Устюрт» миллий табиат боғи рекреация зонаси", "«Qubla Ústirt» milliy tábiyat baǵı rekreaciya zonası", "Национальный природный парк «Южный Устюрт» рекреационная зона", "Southern Ustyurt National Nature Park recreation zone"],
p20_09: ["«Akpetki» davlat buyurtmaxonasi", "«Акпетки» давлат буюртмахонаси", "«Akpetki» mámleketlik buyırtpaxanası", "Государственный заказник «Акпетки»", "Akpetki State Zakaznik"],
p20_10: ["Quyi Amudaryo davlat biosfera rezervati", "Қуйи Амударё давлат биосфера резервати", "Tómengi Ámiwdárya mámleketlik biosfera rezervatı", "Нижне-Амударьинский государственный биосферный резерват", "Lower Amu Darya State Biosphere Reserve"],
p20_11: ["«Saygaçiy» buyurtmaxonasi qöriqlaş zonasi", "«Сайгачий» буюртмахонаси қўриқлаш зонаси", "«Saygachiy» buyırtpaxanası qorǵaw zonası", "Охранная зона заказника «Сайгачий»", "Protective zone of the Saigachiy Zakaznik"],
p20_12: ["«Saygaçiy» majmua landşaft buyurtmaxonasi", "«Сайгачий» мажмуа ландшафт буюртмахонаси", "«Saygachiy» kompleks landshaft buyırtpaxanası", "Комплексный ландшафтный заказник «Сайгачий»", "Saigachiy Complex Landscape Zakaznik"],
p20_13: ["«Janubiy Ustyurt» milliy tabiat boği", "«Жанубий Устюрт» миллий табиат боғи", "«Qubla Ústirt» milliy tábiyat baǵı", "Национальный природный парк «Южный Устюрт»", "Southern Ustyurt National Nature Park"],
p20_14: ["«Sudöçye» davlat buyurtmaxonasi", "«Судўче» давлат буюртмахонаси", "«Sudochye» mámleketlik buyırtpaxanası", "Государственный заказник «Судочье»", "Sudochye State Zakaznik"],
p20_15: ["«Sudöçye» davlat buyurtmaxonasi qöriqlaş zonasi", "«Судўче» давлат буюртмахонаси қўриқлаш зонаси", "«Sudochye» mámleketlik buyırtpaxanası qorǵaw zonası", "Охранная зона государственного заказника «Судочье»", "Protective zone of the Sudochye State Zakaznik"],
p20_16: ["«Xorazm» milliy tabiat boği rekreatsiya zonasi", "«Хоразм» миллий табиат боғи рекреация зонаси", "«Xorezm» milliy tábiyat baǵı rekreaciya zonası", "Национальный природный парк «Хорезм» рекреационная зона", "Khorezm National Nature Park recreation zone"],
p20_17: ["«Xorazm» milliy tabiat boği xöjalik zonasi", "«Хоразм» миллий табиат боғи хўжалик зонаси", "«Xorezm» milliy tábiyat baǵı xojalıq zonası", "Национальный природный парк «Хорезм» хозяйственная зона", "Khorezm National Nature Park economic zone"],
p20_18: ["«Xorazm» milliy tabiat boği qöriqxona zonasi", "«Хоразм» миллий табиат боғи қўриқхона зонаси", "«Xorezm» milliy tábiyat baǵı qorıqxana zonası", "Национальный природный парк «Хорезм» заповедная зона", "Khorezm National Nature Park reserved zone"],
p20_19: ["«Oqtoğ-Tomdi» davlat qöriqxonasi", "«Оқтоғ-Томди» давлат қўриқхонаси", "«Aqtaw-Tomdi» mámleketlik qorıqxanası", "Государственный заповедник «Октог-Томди»", "Aktau-Tomdi State Reserve"],
p20_20: ["«Markaziy Qizilqum» milliy tabiat boği xöjalik zonasi", "«Марказий Қизилқум» миллий табиат боғи хўжалик зонаси", "«Oraylıq Qızılqum» milliy tábiyat baǵı xojalıq zonası", "Национальный природный парк «Центральный Кызылкум» хозяйственная зона", "Central Kyzylkum National Nature Park economic zone"],
p20_21: ["«Oqtov» davlat buyurtmaxonasi", "«Оқтов» давлат буюртмахонаси", "«Aqtaw» mámleketlik buyırtpaxanası", "Государственный заказник «Актау»", "Aktau State Zakaznik"],
p20_22: ["«Markaziy Qizilqum» milliy tabiat boği", "«Марказий Қизилқум» миллий табиат боғи", "«Oraylıq Qızılqum» milliy tábiyat baǵı", "Национальный природный парк «Центральный Кызылкум»", "Central Kyzylkum National Nature Park"],
p20_23: ["«Markaziy Qizilqum» milliy tabiat boği rekreatsiya zonasi", "«Марказий Қизилқум» миллий табиат боғи рекреация зонаси", "«Oraylıq Qızılqum» milliy tábiyat baǵı rekreaciya zonası", "Национальный природный парк «Центральный Кызылкум» рекреационная зона", "Central Kyzylkum National Nature Park recreation zone"],
p20_24: ["«Nurobod» davlat buyurtmaxonasi", "«Нуробод» давлат буюртмахонаси", "«Nurabad» mámleketlik buyırtpaxanası", "Государственный заказник «Нурабад»", "Nurabad State Zakaznik"],
p20_25: ["«Karnabçöl» davlat buyurtmaxonasi", "«Карнабчўл» давлат буюртмахонаси", "«Karnabshól» mámleketlik buyırtpaxanası", "Государственный заказник «Карнабчул»", "Karnabchul State Zakaznik"],
p20_26: ["«Vardonze» tarixiy yodgorligi", "«Вардонзе» тарихий ёдгорлиги", "«Vardonze» tariyxıy esteligi", "Исторический памятник «Вардонзе»", "Vardonze Historical Monument"],
p20_27: ["«Xadiça» davlat buyurtmaxonasi", "«Хадича» давлат буюртмахонаси", "«Xadicha» mámleketlik buyırtpaxanası", "Государственный заказник «Хадича»", "Khadicha State Zakaznik"],
p20_28: ["Qizilqum davlat qöriqxonasi", "Қизилқум давлат қўриқхонаси", "Qızılqum mámleketlik qorıqxanası", "Кызылкумский государственный заповедник", "Kyzylkum State Reserve"],
p20_29: ["«Varaxşa» tarixiy yodgorligi", "«Варахша» тарихий ёдгорлиги", "«Varaxsha» tariyxıy esteligi", "Исторический памятник «Варахша»", "Varakhsha Historical Monument"],
p20_30: ["«Dengizköl» ornitologik buyurtmaxonasi", "«Денгизкўл» орнитологик буюртмахонаси", "«Teńizkól» ornitologiyalıq buyırtpaxanası", "Орнитологический заказник «Денгизкуль»", "Dengizkul Ornithological Zakaznik"],
p20_31: ["«Qizilqum» davlat qöriqxonasi qöriqlaş zonasi", "«Қизилқум» давлат қўриқхонаси қўриқлаш зонаси", "«Qızılqum» mámleketlik qorıqxanası qorǵaw zonası", "Охранная зона государственного заповедника «Кызылкум»", "Protective zone of the Kyzylkum State Reserve"],
p20_32: ["Buxoro «Jayron» ixtisoslaştirilgan pitomnigi", "Бухоро «Жайрон» ихтисослаштирилган питомниги", "Buxara «Jayran» qánigelestirilgen pitomnigi", "Бухарский специализированный питомник «Джейран»", "Bukhara Jeyran Specialised Nursery"],
p20_33: ["«Qumsulton» davlat buyurtmaxonasi", "«Қумсултон» давлат буюртмахонаси", "«Qumsultan» mámleketlik buyırtpaxanası", "Государственный заказник «Кумсултан»", "Kumsultan State Zakaznik"],
p20_34: ["«Muborak» davlat buyurtmaxonasi", "«Муборак» давлат буюртмахонаси", "«Mubárek» mámleketlik buyırtpaxanası", "Государственный заказник «Мубарек»", "Mubarek State Zakaznik"],
p20_35: ["«Qoraqir» davlat buyurtmaxonasi", "«Қорақир» давлат буюртмахонаси", "«Qaraqır» mámleketlik buyırtpaxanası", "Государственный заказник «Кара-Кир»", "Kara-Kir State Zakaznik"],
p20_36: ["Zarafşon milliy tabiat boği", "Зарафшон миллий табиат боғи", "Zarafshan milliy tábiyat baǵı", "Зарафшанский национальный природный парк", "Zarafshan National Nature Park"],
p20_37: ["Hisor davlat qöriqxonasi", "Ҳисор давлат қўриқхонаси", "Gissar mámleketlik qorıqxanası", "Гиссарский государственный заповедник", "Gissar State Reserve"],
p20_38: ["Surxon davlat qöriqxonasi", "Сурхон давлат қўриқхонаси", "Surxan mámleketlik qorıqxanası", "Сурханский государственный заповедник", "Surkhan State Reserve"],
p20_39: ["«Arnasoy» davlat ornitologik buyurtmaxonasi", "«Арнасой» давлат орнитологик буюртмахонаси", "«Arnasay» mámleketlik ornitologiyalıq buyırtpaxanası", "Государственный орнитологический заказник «Арнасай»", "Arnasay State Ornithological Zakaznik"],
p20_40: ["Zomin davlat qöriqxonasi", "Зомин давлат қўриқхонаси", "Zaamin mámleketlik qorıqxanası", "Зааминский государственный заповедник", "Zaamin State Reserve"],
p20_41: ["Nurota davlat qöriqxonasi", "Нурота давлат қўриқхонаси", "Nurata mámleketlik qorıqxanası", "Нуратинский государственный заповедник", "Nurata State Reserve"],
p20_42: ["«Zomin» milliy tabiat boği", "«Зомин» миллий табиат боғи", "«Zaamin» milliy tábiyat baǵı", "Национальный природный парк «Заамин»", "Zaamin National Nature Park"],
p20_43: ["«Qöşrabot» davlat buyurtmaxonasi", "«Қўшработ» давлат буюртмахонаси", "«Qoshrabat» mámleketlik buyırtpaxanası", "Государственный заказник «Кушработ»", "Kushrabat State Zakaznik"],
p20_44: ["Nurota davlat qöriqxonasi qöriqlaş zonasi", "Нурота давлат қўриқхонаси қўриқлаш зонаси", "Nurata mámleketlik qorıqxanası qorǵaw zonası", "Охранная зона Нуратинского государственного заповедника", "Protective zone of the Nurata State Reserve"],
p20_45: ["Zomin davlat qöriqxonasi qöriqlaş zonasi", "Зомин давлат қўриқхонаси қўриқлаш зонаси", "Zaamin mámleketlik qorıqxanası qorǵaw zonası", "Охранная зона Зааминского государственного заповедника", "Protective zone of the Zaamin State Reserve"],
p20_46: ["Hisor davlat qöriqxonasi qöriqlaş zonasi", "Ҳисор давлат қўриқхонаси қўриқлаш зонаси", "Gissar mámleketlik qorıqxanası qorǵaw zonası", "Охранная зона Гиссарского государственного заповедника", "Protective zone of the Gissar State Reserve"],
p20_47: ["Kitob geologik milliy tabiat boği", "Китоб геологик миллий табиат боғи", "Kitab geologiyalıq milliy tábiyat baǵı", "Китабский геологический национальный природный парк", "Kitab Geological National Nature Park"],
p20_48: ["Surxon davlat qöriqxonasi qöriqlaş zonasi", "Сурхон давлат қўриқхонаси қўриқлаш зонаси", "Surxan mámleketlik qorıqxanası qorǵaw zonası", "Охранная зона Сурханского государственного заповедника", "Protective zone of the Surkhan State Reserve"],
p20_49: ["«Pop» milliy tabiat boği", "«Поп» миллий табиат боғи", "«Pap» milliy tábiyat baǵı", "Национальный природный парк «Пап»", "Pap National Nature Park"],
p20_50: ["Ugom-Çotqol milliy tabiat boği", "Угом-Чотқол миллий табиат боғи", "Ugam-Chatqal milliy tábiyat baǵı", "Угам-Чаткальский национальный природный парк", "Ugam-Chatkal National Nature Park"],
p20_51: ["«Mingbuloq» tabiat yodgorligi", "«Мингбулоқ» табиат ёдгорлиги", "«Mıńbulaq» tábiyat esteligi", "Памятник природы «Мингбулакский»", "Mingbulak Nature Monument"],
p20_52: ["«Çust» tabiat yodgorligi", "«Чуст» табиат ёдгорлиги", "«Chust» tábiyat esteligi", "Памятник природы «Чустский»", "Chust Nature Monument"],
p20_53: ["«Omonqöton» milliy tabiat boği", "«Омонқўтон» миллий табиат боғи", "«Amankutan» milliy tábiyat baǵı", "Национальный природный парк «Аманкутан»", "Amankutan National Nature Park"],
p20_54: ["«Bobotoğ» milliy tabiat boği", "«Боботоғ» миллий табиат боғи", "«Babatag» milliy tábiyat baǵı", "Национальный природный парк «Бабатаг»", "Babatag National Nature Park"],
p20_55: ["«Yuqori Töpölong» milliy tabiat boği", "«Юқори Тўпўлонг» миллий табиат боғи", "«Joqarı Topalang» milliy tábiyat baǵı", "Национальный природный парк «Юкори Тупаланг»", "Yukori Tupolang National Nature Park"],
p20_56: ["«Ugom-Çotqol» davlat biosfera rezervati", "«Угом-Чотқол» давлат биосфера резервати", "«Ugam-Chatqal» mámleketlik biosfera rezervatı", "Государственный биосферный резерват «Угам-Чаткал»", "Ugam-Chatkal State Biosphere Reserve"],
p20_57: ["«Çotqol» davlat biosfera qöriqxonasi", "«Чотқол» давлат биосфера қўриқхонаси", "«Chatqal» mámleketlik biosfera qorıqxanası", "Государственный биосферный заповедник «Чаткал»", "Chatkal State Biosphere Reserve"],
p20_58: ["«Yozovon çöli» tabiat yodgorligi", "«Ёзовон чўли» табиат ёдгорлиги", "«Yazavan shóli» tábiyat esteligi", "Памятник природы «Пустыня Ёзёван»", "Yozyovon Desert Nature Monument"],
};

/* ---------- chapters and table descriptors ---------- */
const CHAPTERS = [
  {n: 1, title: "ch1_title", body: "ch1_body", links: [
    ["plates.html#plate-7", "plate_climate", "lang"],
    ["plates.html#plate-10", "plate_climate_normals", "lang"],
    ["data.html#src-climatic_water_deficit", "link_deficit", "s"],
    ["data.html#src-era5_precipitation_normal_1991_2020_point",
     "link_precip_normal", "s"]]},
  {n: 2, title: "ch2_title", body: "ch2_body", links: [
    ["aral.html", "aral_link", "s"],
    ["plates.html#plate-1", "plate_water", "lang"],
    ["plates.html#plate-11", "plate_groundwater", "lang"],
    ["data.html#src-surface_water_permanent_share",
     "link_surface_water", "s"]]},
  {n: 3, title: "ch3_title", body: "ch3_body", links: [
    ["plates.html#plate-2", "plate_land", "lang"],
    ["data.html#src-soil_salinity_share_ece_gt4", "link_salinity", "s"],
    ["data.html#src-land_degradation_share_sdg1531",
     "link_degradation", "s"]]},
  {n: 4, title: "ch4_title", body: "ch4_body", links: [
    ["plates.html#plate-3", "plate_forest", "lang"],
    ["data.html#src-forest_area", "link_forest_area", "s"]]},
  {n: 5, title: "ch5_title", body: "ch5_body", links: [
    ["plates.html#plate-4", "plate_biodiversity", "lang"],
    ["data.html#src-protected_areas", "link_protected", "s"],
    ["data.html#src-biodiversity_intactness_msa",
     "link_biodiversity", "s"]]},
  {n: 6, title: "ch6_title", body: "ch6_body", links: [
    ["plates.html#plate-5", "plate_hazards", "lang"]]},
];
/* Descriptor-driven: one entry per deployed digitised table.
   Columns are [csvField, labelKey, type]; qa_flag / basin_note /
   printed-Russian name columns are never rendered (translated QA
   summaries and row markers carry the flags; the CSV keeps the
   full text). Scope omissions: table09 irrigated-share column and
   table10 built-up class are not displayed (see caveats). */
const TABLES = [
  {id: "table02", label: "2", chapter: 1, rows: 21,
   file: "data/atlas/table02_climate_trends_precip_deficit_snow.csv",
   title: "t02_title", context: "t02_context",
   geo: "geo_national_extremes", period: "period_t02",
   unit: "unit_t02", caveat: "t02_caveat", kind: "direct",
   marker: "t02",
   cols: [["indicator", "col_indicator", "indicator"],
          ["period", "col_period", "period"],
          ["statistic", "col_statistic", "statistic"],
          ["geography_en", "col_geography", "region"],
          ["value", "col_value", "num"],
          ["unit", "col_unit", "unit02"]]},
  {id: "table06", label: "6", chapter: 2, rows: 21,
   file: "data/atlas/table06_aral_runoff_formation_by_country.csv",
   title: "t06_title", context: "t06_context",
   geo: "geo_country_basin", period: "period_longterm_unstated",
   unit: "unit_km3_pct", caveat: "t06_caveat", kind: "pivot06"},
  {id: "table08", label: "8", chapter: 2, rows: 4,
   file: "data/atlas/table08_reservoir_inflow_sources_forecast.csv",
   title: "t08_title", context: "t08_context",
   geo: "geo_reservoirs", period: "period_forecast",
   unit: "unit_t08", caveat: "t08_caveat", kind: "direct",
   cols: [["reservoir_en", "col_reservoir", "reservoir"],
          ["country_en", "col_country", "country"],
          ["basin", "col_basin", "basin"],
          ["inflow_source_glacier_pct", "col_glacier", "num"],
          ["inflow_source_snow_pct", "col_snow", "num"],
          ["inflow_source_rain_pct", "col_rain", "num"],
          ["inflow_source_groundwater_pct", "col_groundwater", "num"],
          ["mean_flow_m3_per_s", "col_mean_flow", "num"],
          ["forecast_max_change_2021_2030_pct",
           "col_forecast_2021", "num"],
          ["forecast_max_change_2041_2050_pct",
           "col_forecast_2041", "num"]]},
  {id: "table09", label: "9", chapter: 3, rows: 14,
   file: "data/atlas/table09_soil_salinity_irrigated_land_by_region.csv",
   title: "t09_title", context: "t09_context", geo: "geo_regions",
   period: "period_unstated", unit: "unit_pct_irrigated",
   caveat: "t09_caveat", kind: "direct",
   cols: [["region_en", "col_region", "region"],
          ["nonsaline_pct_of_irrigated", "col_nonsaline", "num"],
          ["weakly_saline_pct_of_irrigated",
           "col_weakly_saline", "num"],
          ["medium_saline_pct_of_irrigated",
           "col_medium_saline", "num"],
          ["strongly_saline_pct_of_irrigated",
           "col_strongly_saline", "num"]]},
  {id: "table10", label: "10", chapter: 3, rows: 112,
   file: "data/atlas/table10_evi_trend_landcover_by_region_2000_2014.csv",
   title: "t10_title", context: "t10_context", geo: "geo_regions",
   period: "period_2000_2014", unit: "unit_evi_year_inferred",
   caveat: "t10_caveat", kind: "pivot10"},
  {id: "table11_12", label: "11–12", chapter: 3, rows: 14,
   file: "data/atlas/table11_12_cropland_primary_production_degradation_by_region.csv",
   title: "t1112_title", context: "t1112_context",
   geo: "geo_regions", period: "period_2001_2020",
   unit: "unit_ha_pct_cropland", caveat: "t1112_caveat",
   kind: "direct",
   cols: [["region_en", "col_region", "region"],
          ["cropland_area_ha", "col_cropland_area", "num"],
          ["weak_degradation_ha", "col_weak_ha", "num"],
          ["medium_degradation_ha", "col_medium_ha", "num"],
          ["strong_degradation_ha", "col_strong_ha", "num"],
          ["weak_degradation_pct", "col_weak_pct", "num"],
          ["medium_degradation_pct", "col_medium_pct", "num"],
          ["strong_degradation_pct", "col_strong_pct", "num"]]},
  {id: "table13_14", label: "13–14", chapter: 3, rows: 14,
   file: "data/atlas/table13_14_pasture_primary_production_degradation_by_region.csv",
   title: "t1314_title", context: "t1314_context",
   geo: "geo_regions", period: "period_2001_2020",
   unit: "unit_t1314", caveat: "t1314_caveat", kind: "direct",
   marker: "inconsistency",
   cols: [["region_en", "col_region", "region"],
          ["pasture_area_thousand_ha_as_printed",
           "col_pasture_area_thousand", "num"],
          ["weak_degradation_ha", "col_weak_ha", "num"],
          ["medium_degradation_ha", "col_medium_ha", "num"],
          ["strong_degradation_ha", "col_strong_ha", "num"],
          ["weak_degradation_pct", "col_weak_pct", "num"],
          ["medium_degradation_pct", "col_medium_pct", "num"],
          ["strong_degradation_pct", "col_strong_pct", "num"]]},
  {id: "table15", label: "15", chapter: 3, rows: 8,
   file: "data/atlas/table15_pasture_degradation_field_assessment_by_region.csv",
   title: "t15_title", context: "t15_context",
   geo: "geo_regions_7", period: "period_unstated",
   unit: "unit_thousand_ha_pct", caveat: "t15_caveat",
   kind: "direct", marker: "t15",
   cols: [["region_en", "col_region", "region"],
          ["pasture_area_thousand_ha",
           "col_pasture_area_thousand", "num"],
          ["degraded_pasture_thousand_ha",
           "col_degraded_thousand", "num"],
          ["degraded_share_pct_as_printed",
           "col_degraded_share", "num"],
          ["productivity_decline_pct",
           "col_productivity_decline", "num"]]},
  {id: "table16", label: "16", chapter: 3, rows: 27,
   file: "data/atlas/table16_pasture_vegetation_type_evi_trend.csv",
   title: "t16_title", context: "t16_context",
   geo: "geo_national_types", period: "period_unstated",
   unit: "unit_evi_year", caveat: "t16_caveat", kind: "direct",
   cols: [["pasture_vegetation_type_ru_as_printed",
           "col_vegetation_type", "veg"],
          ["evi_trend_per_year", "col_evi_trend", "num"]]},
  {id: "table17", label: "17", chapter: 4, rows: 14,
   file: "data/atlas/table17_closed_forest_area_by_region_2000_2010.csv",
   title: "t17_title", context: "t17_context", geo: "geo_regions",
   period: "period_2000_2010", unit: "unit_ha_pct_region",
   caveat: "t17_caveat", kind: "direct", marker: "source_error",
   cols: [["region_en", "col_region", "region"],
          ["region_area_ha", "col_region_area", "num"],
          ["closed_forest_2000_ha", "col_forest_2000", "num"],
          ["closed_forest_2010_ha", "col_forest_2010", "num"],
          ["forest_share_2000_pct_as_printed",
           "col_share_2000", "num"],
          ["forest_share_2010_pct_as_printed",
           "col_share_2010", "num"],
          ["change_2000_2010_ha_derived",
           "col_change_ha_derived", "num"],
          ["change_2000_2010_pct_derived",
           "col_change_pct_derived", "num"]]},
  {id: "table18", label: "18", chapter: 4, rows: 14,
   file: "data/atlas/table18_forest_shrub_primary_production_degradation_by_region.csv",
   title: "t18_title", context: "t18_context", geo: "geo_regions",
   period: "period_2001_2020", unit: "unit_ha_pct",
   caveat: "t18_caveat", kind: "direct",
   cols: [["region_en", "col_region", "region"],
          ["forest_and_shrub_area_ha",
           "col_forest_shrub_area", "num"],
          ["weak_degradation_pct", "col_weak_pct", "num"],
          ["medium_degradation_pct", "col_medium_pct", "num"],
          ["strong_degradation_pct", "col_strong_pct", "num"]]},
  {id: "table19", label: "19", chapter: 4, rows: 9,
   file: "data/atlas/table19_forest_type_evi_trend_2000_2024.csv",
   title: "t19_title", context: "t19_context",
   geo: "geo_national_types", period: "period_2000_2024",
   unit: "unit_evi_year_assumed", caveat: "t19_caveat",
   kind: "direct",
   cols: [["forest_type_ru_as_printed", "col_forest_type", "forest"],
          ["mean_evi_trend_2000_2024", "col_evi_trend", "num"]]},
  {id: "table20", label: "20", chapter: 5, rows: 58,
   file: "data/atlas/table20_protected_area_evi_trend_2000_2024.csv",
   title: "t20_title", context: "t20_context",
   geo: "geo_protected", period: "period_2000_2024",
   unit: "unit_evi_10y", caveat: "t20_caveat", kind: "direct",
   marker: "t20",
   cols: [["region_en_as_printed", "col_region", "region"],
          ["protected_area_name_ru_as_printed",
           "col_protected_area", "protected"],
          ["mean_evi_growth_per_10_years_2000_2024",
           "col_evi_10y", "num"]]},
  {id: "table21", label: "21", chapter: 6, rows: 40,
   file: "data/atlas/table21_seismic_intensity_recurrence_by_city.csv",
   title: "t21_title", context: "t21_context", geo: "geo_cities",
   period: "period_unstated", unit: "unit_years",
   caveat: "t21_caveat", kind: "pivot21"},
];

/* ---------- value label maps (CSV value -> S key) ---------- */
const INDICATOR_KEYS = {
  precipitation_trend: "ind_precipitation_trend",
  climatic_water_deficit_trend: "ind_climatic_water_deficit_trend",
  snow_cover_depth_trend: "ind_snow_cover_depth_trend",
  expected_precipitation_change_2040:
    "ind_expected_precipitation_change_2040"};
const STATISTIC_KEYS = {
  national_mean: "stat_national_mean",
  regional_maximum_as_printed: "stat_regional_maximum_as_printed",
  regional_minimum_as_printed: "stat_regional_minimum_as_printed"};
const UNIT02_KEYS = {"mm/year": "unit_mm_year",
  "percent of baseline": "unit_percent_baseline"};
const COUNTRY_KEYS = {Uzbekistan: "country_uzbekistan",
  Tajikistan: "country_tajikistan", Kyrgyzstan: "country_kyrgyzstan",
  Turkmenistan: "country_turkmenistan",
  Kazakhstan: "country_kazakhstan", Afghanistan: "country_afghanistan"};
const BASIN_KEYS = {"Amu Darya (Vakhsh)": "basin_amu_vakhsh",
  "Syr Darya (Naryn)": "basin_syr_naryn",
  "Syr Darya basin (Kara Darya)": "basin_syr_karadarya",
  "Syr Darya basin (Chirchiq)": "basin_syr_chirchiq"};
const RESERVOIR_KEYS = {Nurek: "reservoir_nurek",
  Toktogul: "reservoir_toktogul", Andijan: "reservoir_andijan",
  Charvak: "reservoir_charvak"};
const CITY_KEYS = {Almalyk: "city_almalyk", Bukhara: "city_bukhara",
  Fergana: "city_fergana", Kokand: "city_kokand",
  Muruntau: "city_muruntau", Navoi: "city_navoi",
  Samarkand: "city_samarkand", Shargun: "city_shargun",
  Tashkent: "city_tashkent", Termez: "city_termez"};
/* Built-up class deliberately absent (ecological scope omission). */
const LANDCOVER_ORDER = ["tree_vegetation", "shrub_vegetation",
  "grassland_vegetation", "cropland", "bare_surface",
  "water_bodies", "wetlands"];
const LANDCOVER_KEYS = {tree_vegetation: "lc_tree_vegetation",
  shrub_vegetation: "lc_shrub_vegetation",
  grassland_vegetation: "lc_grassland_vegetation",
  cropland: "lc_cropland", bare_surface: "lc_bare_surface",
  water_bodies: "lc_water_bodies", wetlands: "lc_wetlands"};
const REGION_CODES = {Karakalpakstan: "1735", Andijan: "1703",
  Bukhara: "1706", Jizzakh: "1708", Kashkadarya: "1710",
  Navoi: "1712", Namangan: "1714", Samarkand: "1718",
  Surkhandarya: "1722", Syrdarya: "1724", "Tashkent region": "1727",
  Fergana: "1730", Khorezm: "1733", "Tashkent city": "1726"};
const VEG_KEYS = {
  "Полынные сообщества (Artemisia)": "v16_01",
  "Гармальные сообщества (Peganum harmala)": "v16_02",
  "Солянково-эфемерные сообщества на галечниках": "v16_03",
  "Солянково-разнотравные сообщества": "v16_04",
  "Мелкотравно-злаково-разнотравные сообщества": "v16_05",
  "Белосаксауловые сообщества (Haloxylon persicum)": "v16_06",
  "Разнотравно-типчаковые сообщества среди арчевых редколесий": "v16_07",
  "Крупнотравно-эфемерные сообщества": "v16_08",
  "Разнотравно-злаковые сообщества среди арчевых насаждений": "v16_09",
  "Камышовые сообщества (Phragmites)": "v16_10",
  "Боялышниковые сообщества (Krascheninnikovia ceratoides)": "v16_11",
  "Разнотравные сообщества": "v16_12",
  "Разнотравно-шуваковые сообщества адырной зоны (предгорий)": "v16_13",
  "Разнотравные сообщества в фисташковых редколесьях": "v16_14",
  "Разнотравные сообщества среди кустарниковых зарослей": "v16_15",
  "Сингреновые сообщества (локальное название; вид уточняется)": "v16_16",
  "Полынно-разнотравные сообщества": "v16_17",
  "Анабазисовые сообщества (Anabasis; локальное «кейреук»)": "v16_18",
  "Черкезовые сообщества (Salsola arbuscula и близкие виды)": "v16_19",
  "Джузгуновые сообщества (Calligonum)": "v16_20",
  "Разнотравно-эфемерные сообщества с миндалём": "v16_21",
  "Житняковые сообщества (Agropyron/Elymus)": "v16_22",
  "Тамарисковые сообщества (Tamarix)": "v16_23",
  "Сообщества с доминированием «партака» (локальное пустынное кустарничковое растение; вид уточняется)": "v16_24",
  "Кострово-разнотравные сообщества (Bromus)": "v16_25",
  "Черносаксауловые сообщества (Haloxylon aphyllum)": "v16_26",
  "Разнотравные сообщества в тугайных лесах": "v16_27",
};
const FOREST_KEYS = {
  "Саксаульники": "f19_01",
  "Кустарниковые сообщества": "f19_02",
  "Кустарниковидные сообщества": "f19_03",
  "Засоленные безлесные земли, входящие в состав лесного фонда": "f19_04",
  "Хвойные леса": "f19_05",
  "Смешанные леса": "f19_06",
  "Плодовые": "f19_07",
  "Ореховые леса": "f19_08",
  "Лиственные леса (тугаи)": "f19_09",
};
const PROT_KEYS = {
  "Национальный природный парк «Приаралье»": "p20_01",
  "Нижне-Амударьинский государственный биосферный резерват охранная зона (ранее Заповедник Бадай-Тугай)": "p20_02",
  "Национальный природный парк «Аралкум»": "p20_03",
  "Нижне-Амударьинский государственный биосферный резерват переходная зона": "p20_04",
  "Охранная зона государственного заказника «Акпетки»": "p20_05",
  "Государственный заказник «Барсакельмес»": "p20_06",
  "Национальный природный парк «Южный Устюрт» хозяйственная зона": "p20_07",
  "Национальный природный парк «Южный Устюрт» рекреационная зона": "p20_08",
  "Государственный заказник «Акпетки»": "p20_09",
  "Нижне-Амударьинский государственный биосферный резерват": "p20_10",
  "Охранная зона заказника «Сайгачий»": "p20_11",
  "Комплексный ландшафтный заказник «Сайгачий»": "p20_12",
  "Национальный природный парк «Южный Устюрт»": "p20_13",
  "Государственный заказник «Судочье»": "p20_14",
  "Охранная зона государственного заказника «Судочье»": "p20_15",
  "Национальный природный парк «Хорезм» рекреационная зона": "p20_16",
  "Национальный природный парк «Хорезм» хозяйственная зона": "p20_17",
  "Национальный природный парк «Хорезм» заповедная зона": "p20_18",
  "Государственный заповедник «Октог-Томди»": "p20_19",
  "Национальный природный парк «Центральный Кызылкум» хозяйственная зона": "p20_20",
  "Государственный заказник «Актау»": "p20_21",
  "Национальный природный парк «Центральный Кызылкум»": "p20_22",
  "Национальный природный парк «Центральный Кызылкум» рекреационная зона": "p20_23",
  "Государственный заказник «Нурабад»": "p20_24",
  "Государственный заказник «Карнабчул»": "p20_25",
  "Исторический памятник «Вардонзе»": "p20_26",
  "Государственный заказник «Хадича»": "p20_27",
  "Кызылкумский государственный заповедник": "p20_28",
  "Исторический памятник «Варахша»": "p20_29",
  "Орнитологический заказник «Денгизкуль»": "p20_30",
  "Охранная зона государственного заповедника «Кызылкум»": "p20_31",
  "Бухарский специализированный питомник «Джейран»": "p20_32",
  "Государственный заказник «Кумсултан»": "p20_33",
  "Государственный заказник «Мубарек»": "p20_34",
  "Государственный заказник «Кара-Кир»": "p20_35",
  "Зарафшанский национальный природный парк": "p20_36",
  "Гиссарский государственный заповедник": "p20_37",
  "Сурханский государственный заповедник": "p20_38",
  "Государственный орнитологический заказник «Арнасай»": "p20_39",
  "Зааминский государственный заповедник": "p20_40",
  "Нуратинский государственный заповедник": "p20_41",
  "Национальный природный парк «Заамин»": "p20_42",
  "Государственный заказник «Кушработ»": "p20_43",
  "Охранная зона Нуратинского государственного заповедника": "p20_44",
  "Охранная зона Зааминского государственного заповедника": "p20_45",
  "Охранная зона Гиссарского государственного заповедника": "p20_46",
  "Китабский геологический национальный природный парк": "p20_47",
  "Охранная зона Сурханского государственного заповедника": "p20_48",
  "Национальный природный парк «Пап»": "p20_49",
  "Угам-Чаткальский национальный природный парк": "p20_50",
  "Памятник природы «Мингбулакский»": "p20_51",
  "Памятник природы «Чустский»": "p20_52",
  "Национальный природный парк «Аманкутан»": "p20_53",
  "Национальный природный парк «Бабатаг»": "p20_54",
  "Национальный природный парк «Юкори Тупаланг»": "p20_55",
  "Государственный биосферный резерват «Угам-Чаткал»": "p20_56",
  "Государственный биосферный заповедник «Чаткал»": "p20_57",
  "Памятник природы «Пустыня Ёзёван»": "p20_58",
};

/* ---------- CSV parser (RFC 4180) ---------- */
function parseCSV(text) {
  const src = String(text == null ? "" : text).replace(/^\ufeff/, "");
  const table = [];
  let row = [], field = "", quoted = false, i = 0;
  const endField = () => { row.push(field); field = ""; };
  const endRow = () => { endField(); table.push(row); row = []; };
  while (i < src.length) {
    const c = src[i];
    if (quoted) {
      if (c === '"') {
        if (src[i + 1] === '"') { field += '"'; i += 2; }
        else { quoted = false; i += 1; }
      } else { field += c; i += 1; }
    } else if (c === '"' && field === "") { quoted = true; i += 1; }
    else if (c === ",") { endField(); i += 1; }
    else if (c === "\r") {
      endRow(); i += src[i + 1] === "\n" ? 2 : 1;
    } else if (c === "\n") { endRow(); i += 1; }
    else { field += c; i += 1; }
  }
  if (field !== "" || row.length) endRow();
  const clean = table.filter(r => r.length > 1 || r[0] !== "");
  const header = clean.length ? clean[0] : [];
  const rows = clean.slice(1).map(r => {
    const o = {};
    header.forEach((h, j) => { o[h] = r[j] == null ? "" : r[j]; });
    return o;
  });
  return {header, rows};
}

/* ---------- printed-precision number formatting ---------- */
/* Missing stays an em dash, printed zero stays zero, trailing
   zeros and scientific-notation precision are preserved; only
   grouping and the decimal separator follow the locale. */
function fmtPrinted(raw, locale) {
  if (raw == null || String(raw).trim() === "") return "—";
  let s = String(raw).trim(), prefix = "";
  if (s[0] === ">" || s[0] === "<") { prefix = s[0]; s = s.slice(1); }
  if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(s))
    return prefix + s;
  let sign = "";
  if (s[0] === "-" || s[0] === "+") {
    sign = s[0] === "-" ? "-" : ""; s = s.slice(1);
  }
  let mantissa = s, exp = 0;
  const eAt = s.search(/[eE]/);
  if (eAt >= 0) {
    mantissa = s.slice(0, eAt); exp = parseInt(s.slice(eAt + 1), 10);
  }
  const dot = mantissa.indexOf(".");
  let digits = mantissa.replace(".", "");
  let point = (dot < 0 ? mantissa.length : dot) + exp;
  if (point <= 0) { digits = "0".repeat(-point) + digits; point = 0; }
  if (point >= digits.length)
    digits = digits + "0".repeat(point - digits.length);
  let intPart = point === 0 ? "0" : digits.slice(0, point);
  let fracPart = point >= digits.length ? "" : digits.slice(point);
  intPart = intPart.replace(/^0+(?=\d)/, "");
  if (exp !== 0) fracPart = fracPart.replace(/0+$/, "");
  const parts = new Intl.NumberFormat(locale || "en-GB")
    .formatToParts(1234.5);
  const group = (parts.find(p => p.type === "group") || {}).value || ",";
  const decimal =
    (parts.find(p => p.type === "decimal") || {}).value || ".";
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, group);
  return prefix + sign + grouped +
    (fracPart ? decimal + fracPart : "");
}

/* ---------- pivots (pure; unit-tested in scripts/test_unep.js) --- */
function pivot(rows, rowField, colField, colOrder, cellOf, keep) {
  const rowKeys = [], cells = {};
  for (const r of rows) {
    if (keep && !keep(r)) continue;
    const rk = r[rowField], ck = r[colField];
    if (!cells[rk]) { cells[rk] = {}; rowKeys.push(rk); }
    cells[rk][ck] = cellOf(r);
  }
  return {rowKeys, colKeys: colOrder.slice(), cells};
}
const pivot06 = rows => pivot(rows, "country_en", "basin",
  ["Amu Darya", "Syr Darya", "Amu+Syr total"],
  r => ({volume: r.volume_km3_per_year,
         share: r.share_pct_of_basin, status: r.value_status,
         total: r.is_total_row === "true"}));
const pivot10 = rows => pivot(rows, "region_en",
  "land_cover_class_en", LANDCOVER_ORDER,
  r => ({value: r.evi_trend_per_year_2000_2014, qa: r.qa_flag || "",
         total: r.is_total_row === "true"}),
  r => r.land_cover_class_en !== "built_up_territories");
const pivot21 = rows => pivot(rows, "city_en", "intensity_msk64",
  ["7", "8", "9", "10"],
  r => ({value: r.recurrence_period_years_as_printed,
         status: r.value_status}));

/* ---------- rendering ---------- */
function markerFor(kind, row) {
  const qa = row.qa_flag || "";
  if (kind === "t02")
    return /SOURCE ERROR|Modelled/.test(qa);
  if (kind === "inconsistency") return /SOURCE INCONSISTENCY/.test(qa);
  if (kind === "t15")
    return /SOURCE ERROR|Printed degraded total/.test(qa);
  if (kind === "source_error") return /SOURCE ERROR/.test(qa);
  if (kind === "t20")
    return /suspect|truncated/.test(qa);
  return false;
}
async function render() {
  const OE = window.OE, esc = OE.esc;
  const LI = {uz: 0, "uz-Cyrl": 1, kaa: 2, ru: 3, en: 4}[OE.LANG];
  const t = k => (S[k] || [])[LI] || k;
  const locale = OE.locale();
  const num = v => esc(fmtPrinted(v, locale));
  const withLang = href => {
    const at = href.indexOf("#");
    return at < 0 ? `${href}?lang=${OE.LANG}`
      : `${href.slice(0, at)}?lang=${OE.LANG}${href.slice(at)}`;
  };
  const regionLabel = raw => {
    if (raw === "Uzbekistan") return t("geo_uzbekistan");
    if (raw === "Total") return t("total");
    if (raw === "Total of listed regions") return t("geo_total_listed");
    const printed = / \(as printed\)$/.test(raw || "");
    const base = printed ? raw.replace(/ \(as printed\)$/, "") : raw;
    const code = REGION_CODES[base];
    let label = base;
    if (code && OE.names() && OE.regionName) {
      const named = OE.regionName(code);
      if (named && named !== code) label = named;
      else if (base === "Tashkent city") label = t("geo_tashkent_city");
    } else if (base === "Tashkent city") label = t("geo_tashkent_city");
    return printed ? `${label} (${t("as_printed")})` : label;
  };
  const mapped = (map, raw) => map[raw] ? t(map[raw]) : raw;
  const cellText = (type, row, field) => {
    const raw = row[field];
    switch (type) {
      case "num": return num(raw);
      case "indicator": return esc(mapped(INDICATOR_KEYS, raw));
      case "statistic": return esc(mapped(STATISTIC_KEYS, raw));
      case "unit02": return esc(mapped(UNIT02_KEYS, raw));
      case "country": return esc(mapped(COUNTRY_KEYS, raw));
      case "basin": return esc(mapped(BASIN_KEYS, raw));
      case "reservoir": return esc(mapped(RESERVOIR_KEYS, raw));
      case "region": return esc(regionLabel(raw));
      case "veg": return esc(mapped(VEG_KEYS, raw));
      case "forest": return esc(mapped(FOREST_KEYS, raw));
      case "protected": return esc(mapped(PROT_KEYS, raw));
      case "period":
        return esc(String(raw).replace(/(\d{4})-(\d{4})/g, "$1–$2")
          .replace(/ vs /g, " / "));
      default: return esc(raw);
    }
  };
  const tableShell = (d, headCells, bodyRows, anyMarker) =>
    `<div class="unep-tablewrap" tabindex="0" role="region" ` +
    `aria-label="${esc(t(d.title))}"><table class="unep-table">` +
    `<caption>${esc(t("source_table").replace("{n}", d.label))} · ` +
    `${esc(t(d.unit))}</caption><thead><tr>${headCells}</tr></thead>` +
    `<tbody>${bodyRows}</tbody></table></div>` +
    (anyMarker ? `<p class="unep-marker">${esc(t("marker_note"))}</p>`
               : "");
  const head = labels => labels.map((label, i) =>
    `<th scope="col"${i ? ' class="num"' : ""}>${esc(label)}</th>`)
    .join("");
  function directHtml(d, rows) {
    let anyMarker = false;
    const body = rows.map(row => {
      const marked = markerFor(d.marker, row);
      anyMarker = anyMarker || marked;
      const total = row.is_total_row === "true";
      return `<tr${total ? ' class="unep-total"' : ""}>` +
        d.cols.map(([field, , type], i) => {
          const text = cellText(type, row, field) +
            (i === 0 && marked ? " †" : "");
          return i === 0 ? `<th scope="row">${text}</th>`
            : `<td${type === "num" ? ' class="num"' : ""}>${text}</td>`;
        }).join("") + "</tr>";
    }).join("");
    return tableShell(d, head(d.cols.map(c => t(c[1]))), body,
                      anyMarker);
  }
  function pivot06Html(d, rows) {
    const p = pivot06(rows);
    const labels = [t("col_country"), t("col_amu_volume"),
      t("col_amu_share"), t("col_syr_volume"), t("col_syr_share"),
      t("col_total_volume"), t("col_total_share")];
    const body = p.rowKeys.map(country => {
      const total = country === "Total";
      const cells = p.colKeys.map(basin => {
        const c = p.cells[country][basin];
        if (!c || c.status !== "printed")
          return `<td class="num" aria-label="${esc(t("not_applicable"))}">—</td>` +
                 `<td class="num" aria-label="${esc(t("not_applicable"))}">—</td>`;
        return `<td class="num">${num(c.volume)}</td>` +
               `<td class="num">${num(c.share)}</td>`;
      }).join("");
      return `<tr${total ? ' class="unep-total"' : ""}>` +
        `<th scope="row">${esc(mapped(COUNTRY_KEYS, country) === country && total ? t("total") : mapped(COUNTRY_KEYS, country))}</th>${cells}</tr>`;
    }).join("");
    return tableShell(d, head(labels), body, false);
  }
  function pivot10Html(d, rows) {
    const p = pivot10(rows);
    let anyMarker = false;
    const labels = [t("col_region")]
      .concat(p.colKeys.map(k => t(LANDCOVER_KEYS[k])));
    const body = p.rowKeys.map(region => {
      const cells = p.colKeys.map(k => {
        const c = p.cells[region][k];
        if (!c) return `<td class="num">—</td>`;
        const marked = /Printed as 0/.test(c.qa);
        anyMarker = anyMarker || marked;
        return `<td class="num">${num(c.value)}${marked ? " †" : ""}</td>`;
      }).join("");
      const total = region === "Uzbekistan";
      return `<tr${total ? ' class="unep-total"' : ""}>` +
        `<th scope="row">${esc(regionLabel(region))}</th>${cells}</tr>`;
    }).join("");
    return tableShell(d, head(labels), body, anyMarker);
  }
  function pivot21Html(d, rows) {
    const p = pivot21(rows);
    const labels = [t("col_city")]
      .concat(p.colKeys.map(k => t("col_intensity_" + k)));
    const body = p.rowKeys.map(city => {
      const cells = p.colKeys.map(k => {
        const c = p.cells[city][k];
        if (!c || c.status !== "printed" || c.value === "")
          return `<td class="num" aria-label="${esc(t("no_recurrence"))}">—</td>`;
        return `<td class="num">${num(c.value)}</td>`;
      }).join("");
      return `<tr><th scope="row">${esc(mapped(CITY_KEYS, city))}</th>${cells}</tr>`;
    }).join("");
    return tableShell(d, head(labels), body, false);
  }
  const builders = {direct: directHtml, pivot06: pivot06Html,
                    pivot10: pivot10Html, pivot21: pivot21Html};

  OE.renderChrome("unep.html");
  document.title = `${t("title")} — ${OE.T("site_name")}`;
  const chapterHtml = ch =>
    `<section class="unep-chapter" id="chapter-${ch.n}">` +
    `<h2>${esc(t(ch.title))}</h2><p>${esc(t(ch.body))}</p>` +
    `<p class="unep-links">` + ch.links.map(([href, key, kind]) =>
      `<a href="${esc(withLang(href))}">` +
      `${esc(kind === "lang" ? OE.T(key) : t(key))}</a>`).join(" · ") +
    `</p>` +
    TABLES.filter(d => d.chapter === ch.n).map(d =>
      `<article class="unep-table-article" id="${d.id}">` +
      `<h3>${esc(t("source_table").replace("{n}", d.label))} · ` +
      `${esc(t(d.title))}</h3>` +
      `<p>${esc(t(d.context))}</p>` +
      `<p class="unep-meta"><b>${esc(t("geography"))}:</b> ` +
      `${esc(t(d.geo))} · <b>${esc(t("period"))}:</b> ` +
      `${esc(t(d.period))} · <b>${esc(t("unit"))}:</b> ` +
      `${esc(t(d.unit))}</p>` +
      `<p class="unep-caveat"><b>${esc(t("caveat_qa"))}:</b> ` +
      `${esc(t(d.caveat))}</p>` +
      `<p class="unep-download">` +
      `<a href="${esc(d.file)}" download>${esc(t("download_csv"))}</a></p>` +
      `<details class="unep-details">` +
      `<summary>${esc(t("open_table").replace("{n}", d.rows))}</summary>` +
      `<div id="unep-body-${d.id}"><p class="unep-marker">` +
      `${esc(t("loading"))}</p></div></details></article>`).join("") +
    `</section>`;
  document.getElementById("app").innerHTML =
    `<div class="unep"><h1>${esc(t("title"))}</h1><div class="rule"></div>` +
    `<p class="tagline">${esc(t("intro"))}</p>` +
    `<p class="unep-ack">${esc(t("ack"))} ` +
    `<a href="https://wedocs.unep.org/20.500.11822/48932">` +
    `wedocs.unep.org/20.500.11822/48932</a></p>` +
    `<p>${esc(t("scope"))}</p><p>${esc(t("names_note"))}</p>` +
    `<p>${esc(t("how"))}</p>` +
    `<nav class="unep-contents" aria-label="${esc(t("contents"))}">` +
    CHAPTERS.map(ch =>
      `<a href="#chapter-${ch.n}">${esc(t(ch.title))}</a>`).join("") +
    `</nav>` +
    CHAPTERS.map(chapterHtml).join("") +
    `<p class="unep-links">` +
    `<a href="${esc(withLang("plates.html"))}">${esc(t("plates_link"))}</a> · ` +
    `<a href="${esc(withLang("data.html#src-unep"))}">${esc(t("data_link"))}</a> · ` +
    `<a href="data/atlas/provenance.json" download>${esc(t("provenance_link"))}</a>` +
    `</p></div>`;

  const openHash = () => {
    if (!location.hash) return;
    let el = null;
    try { el = document.getElementById(
      decodeURIComponent(location.hash.slice(1))); } catch (e) { /* */ }
    if (!el) return;
    const details = el.closest("details") || el.querySelector("details");
    if (details) details.open = true;
    if (el.tagName === "DETAILS") el.open = true;
    el.scrollIntoView();
  };
  if (!render.wired) {
    render.wired = true;
    /* Excel needs a byte-order mark to read Cyrillic. The repository
       files stay as they are; the mark is added to the saved copy. */
    document.addEventListener("click", async e => {
      const a = e.target.closest && e.target.closest(
        'a[download][href^="data/atlas/"][href$=".csv"]');
      if (!a) return;
      e.preventDefault();
      const href = a.getAttribute("href");
      try {
        const res = await fetch(href);
        if (!res.ok) throw new Error(res.status);
        const text = (await res.text()).replace(/^\ufeff/, "");
        const link = document.createElement("a");
        link.href = URL.createObjectURL(new Blob(["\ufeff" + text],
          {type: "text/csv;charset=utf-8"}));
        link.download = href.split("/").pop();
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      } catch (err) { location.href = href; }
    });
    window.addEventListener("hashchange", openHash);
    let printState = null;
    window.addEventListener("beforeprint", () => {
      const all = document.querySelectorAll(".unep-details");
      printState = Array.from(all, d => d.open);
      all.forEach(d => { d.open = true; });
    });
    window.addEventListener("afterprint", () => {
      if (!printState) return;
      document.querySelectorAll(".unep-details")
        .forEach((d, i) => { d.open = Boolean(printState[i]); });
      printState = null;
    });
  }
  openHash();
  const results = await Promise.allSettled(
    TABLES.map(d => OE.loadText(d.file)));
  results.forEach((result, i) => {
    const d = TABLES[i];
    const host = document.getElementById("unep-body-" + d.id);
    if (!host) return;
    if (result.status !== "fulfilled") {
      host.innerHTML = `<p class="unep-marker">${esc(t("load_error"))}</p>`;
      return;
    }
    try {
      host.innerHTML = builders[d.kind](d, parseCSV(result.value).rows);
    } catch (e) {
      host.innerHTML = `<p class="unep-marker">${esc(t("load_error"))}</p>`;
    }
  });
  openHash();
}

const api = {render, parseCSV, fmtPrinted, pivot06, pivot10, pivot21,
             TABLES, CHAPTERS, S};
if (typeof window !== "undefined") window.OEUnep = api;
if (typeof module !== "undefined" && module.exports)
  module.exports = api;
})();
