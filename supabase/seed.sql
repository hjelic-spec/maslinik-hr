-- ===========================================
-- SEED PODACI za Maslinik.hr
-- ===========================================

-- Tipovi radova (sistemski)
INSERT INTO work_types (name, category, description, is_system) VALUES
  ('Zimska rezidba', 'rezidba', 'Oblikovna i rodna rezidba u mirovanju', true),
  ('Ljetna rezidba', 'rezidba', 'Uklanjanje vodopija i prorjeđivanje', true),
  ('Rezidba nakon berbe', 'rezidba', 'Sanitarna rezidba oštećenih grana', true),
  ('Prskanje - fungicid', 'zastita', 'Tretiranje protiv gljivičnih bolesti', true),
  ('Prskanje - insekticid', 'zastita', 'Tretiranje protiv štetnika', true),
  ('Prskanje - bakreni preparat', 'zastita', 'Preventivno bakreno prskanje', true),
  ('Postavljanje lovki', 'zastita', 'Postavljanje McPhail/žutih ljepljivih lovki', true),
  ('Provjera lovki', 'zastita', 'Tjedna provjera i brojanje ulova', true),
  ('Gnojidba - mineralna', 'gnojidba', 'Primjena mineralnih gnojiva', true),
  ('Gnojidba - organska', 'gnojidba', 'Primjena organskih gnojiva (kompost, stajnjak)', true),
  ('Folijarna gnojidba', 'gnojidba', 'Prihrana preko lista', true),
  ('Berba - ručna', 'berba', 'Ručno branje maslina', true),
  ('Berba - strojno češljanje', 'berba', 'Berba mehaničkim češljevima', true),
  ('Berba - tresač', 'berba', 'Berba strojnim tresačem', true),
  ('Navodnjavanje', 'navodnjavanje', 'Zalijevanje maslinika', true),
  ('Košnja trave', 'odrzavanje', 'Košnja trave i korova', true),
  ('Mulčiranje', 'odrzavanje', 'Mulčiranje tla oko stabala', true),
  ('Krčenje drače', 'odrzavanje', 'Ručno ili strojno uklanjanje drače', true),
  ('Frezanje', 'odrzavanje', 'Strojno frezanje tla', true),
  ('Čišćenje protupožarnog pojasa', 'odrzavanje', 'Održavanje protupožarnih pojaseva', true),
  ('Analiza tla', 'ostalo', 'Uzorkovanje i slanje tla na analizu', true),
  ('Analiza lista', 'ostalo', 'Uzorkovanje i slanje lista na analizu', true),
  ('Prešanje u uljari', 'ostalo', 'Odvoz maslina i prerada u ulje', true);

-- Predlošci kalendara
INSERT INTO calendar_templates (name, region, variety_group, source) VALUES
  ('Standardni kalendar - Istra', 'istra', NULL, 'HAPIH / Institut za poljoprivredu i turizam Poreč'),
  ('Standardni kalendar - Dalmacija', 'dalmacija', NULL, 'HAPIH / Agronomski fakultet Split'),
  ('Standardni kalendar - Kvarner', 'kvarner', NULL, 'HAPIH / Savjetodavna služba');

-- BBCH fenološki predlošci za masline
INSERT INTO phenology_templates (variety_group, region, bbch_code, bbch_name, description, avg_start_month, avg_start_day, avg_end_month, avg_end_day) VALUES
  ('sve', 'sve', '00', 'Dormancija', 'Zimski mir, pupovi zatvoreni', 12, 1, 2, 15),
  ('sve', 'sve', '07', 'Početak bubrenja pupova', 'Pupovi počinju bubriti', 2, 15, 3, 15),
  ('sve', 'sve', '11', 'Prvi listovi vidljivi', 'Početak vegetacije, mladi listovi', 3, 1, 3, 31),
  ('sve', 'sve', '15', 'Razvoj izdanaka', 'Novi izdanci 5+ cm', 3, 15, 4, 15),
  ('sve', 'sve', '51', 'Cvjetni pupovi vidljivi', 'Grozdovi cvjetnih pupova na mladicama', 4, 1, 4, 30),
  ('sve', 'sve', '55', 'Cvjetni pupovi nabrekli', 'Latice vidljive ali zatvorene', 4, 15, 5, 10),
  ('sve', 'sve', '61', 'Početak cvatnje (10%)', 'Prvih 10% cvjetova otvoreno', 5, 1, 5, 20),
  ('sve', 'sve', '65', 'Puna cvatnja (50%)', '50% cvjetova otvoreno, oprašivanje u tijeku', 5, 10, 5, 31),
  ('sve', 'sve', '69', 'Kraj cvatnje', 'Većina latica opala', 5, 20, 6, 10),
  ('sve', 'sve', '71', 'Zametanje plodova', 'Mali plodovi vidljivi nakon oplodnje', 6, 1, 6, 30),
  ('sve', 'sve', '75', 'Otvrdnjavanje koštice', 'Koštica se stvrdnjava, plod raste', 7, 1, 7, 31),
  ('sve', 'sve', '79', 'Plod gotovo pune veličine', 'Plod dosegao ~90% konačne veličine', 8, 1, 8, 31),
  ('sve', 'sve', '81', 'Početak promjene boje (veraison)', 'Plodovi počinju mijenjati boju iz zelene', 9, 1, 9, 30),
  ('sve', 'sve', '85', 'Napredovanje dozrijevanja', '50% plodova promijenilo boju', 9, 15, 10, 15),
  ('sve', 'sve', '89', 'Puna zrelost', 'Plodovi potpuno obojeni, spremni za berbu', 10, 1, 11, 30),
  ('sve', 'sve', '92', 'Prezrelost', 'Plodovi prezreli, počinju opadati', 11, 15, 12, 15);

-- Kategorije baze znanja
INSERT INTO knowledge_categories (name, slug, sort_order) VALUES
  ('Sorte maslina', 'sorte', 1),
  ('Bolesti', 'bolesti', 2),
  ('Štetnici', 'stetnici', 3),
  ('Agrotehnika', 'agrotehnika', 4),
  ('Rezidba', 'rezidba', 5),
  ('Gnojidba i tlo', 'gnojidba-tlo', 6),
  ('Zaštita bilja', 'zastita-bilja', 7),
  ('Navodnjavanje', 'navodnjavanje', 8),
  ('Berba i prerada', 'berba-prerada', 9),
  ('Kvaliteta ulja', 'kvaliteta-ulja', 10),
  ('Zakonodavstvo', 'zakonodavstvo', 11),
  ('Ekološka proizvodnja', 'eko-proizvodnja', 12);

-- Izvori znanja
INSERT INTO knowledge_sources (name, url, source_type) VALUES
  ('Agronomski fakultet Zagreb', 'https://www.agr.unizg.hr', 'faculty'),
  ('Agronomski fakultet Split', 'https://www.pfst.unist.hr', 'faculty'),
  ('Institut za poljoprivredu i turizam Poreč', 'https://www.iptpo.hr', 'faculty'),
  ('HAPIH - Hrvatska agencija za poljoprivredu i hranu', 'https://www.hapih.hr', 'agency'),
  ('Ministarstvo poljoprivrede', 'https://poljoprivreda.gov.hr', 'ministry'),
  ('Savjetodavna služba', 'https://www.savjetodavna.hr', 'advisory'),
  ('Maslina - stručni časopis', NULL, 'journal'),
  ('Pomologia Croatica', NULL, 'journal');

-- Pragovi štetnosti za glavne štetnike maslina
INSERT INTO pest_thresholds (pest_species, trap_type, bbch_phase_start, bbch_phase_end, threshold_count, threshold_period_days, action_recommendation, source) VALUES
  ('Bactrocera oleae (maslinin moljac)', 'mcphail', '79', '89', 5, 7, 'Tretiranje odobrenim insekticidom ili Attract & Kill metodom', 'HAPIH'),
  ('Prays oleae (maslinina muha)', 'mcphail', '51', '69', 3, 7, 'Tretiranje u fazi cvjetnog pupa ili zametanja ploda', 'HAPIH'),
  ('Saissetia oleae (maslinina štitasta uš)', 'yellow_sticky', '15', '79', 10, 7, 'Tretiranje mineralnim uljem ili odobrenim insekticidom', 'HAPIH'),
  ('Euphyllura olivina (maslinina buha)', 'yellow_sticky', '07', '55', 15, 7, 'Tretiranje u fazi bubrenja pupova', 'HAPIH');

-- Registar sredstava za zaštitu bilja (najčešća)
INSERT INTO plant_protection_products (name, active_substance, withdrawal_days, is_organic_allowed, target_pests) VALUES
  ('Bordoška juha', 'bakreni sulfat', 21, true, ARRAY['paunovo oko', 'čađavica', 'gljivične bolesti']),
  ('Neoram WG', 'bakreni oksiklorid', 21, true, ARRAY['paunovo oko', 'čađavica']),
  ('Dimetoat EC 400', 'dimetoat', 28, false, ARRAY['maslinin moljac', 'maslinina muha']),
  ('Karate Zeon', 'lambda-cihalotrin', 14, false, ARRAY['maslinin moljac', 'maslinina muha']),
  ('Spinosad', 'spinosad', 7, true, ARRAY['maslinin moljac', 'maslinina muha']),
  ('Mineralno ulje', 'parafinska ulja', 0, true, ARRAY['maslinina štitasta uš', 'crveni pauk']),
  ('Ekološki bakreni preparat', 'bakreni hidroksid', 21, true, ARRAY['paunovo oko', 'čađavica', 'rak masline']);

-- ===========================================
-- ČLANCI BAZE ZNANJA
-- ===========================================

-- Sorte maslina
INSERT INTO knowledge_articles (title, content, summary, category_id, source_id, author, published_at, tags, is_published)
SELECT
  'Oblica — najzastupljenija hrvatska sorta',
  E'# Oblica (Orkula)\n\nOblica je najraširenija autohtona hrvatska sorta masline, zastupljena s oko 60% u ukupnom sortimentu. Posebno je rasprostranjena u Dalmaciji.\n\n## Obilježja\n- **Stablo**: Srednje bujno, okruglaste krošnje\n- **Plod**: Srednje velik (3-5 g), okruglast, asimetričan\n- **Ulje**: Blago do srednje intenzivno, voćno, s notama rajčice i zelene jabuke\n- **Randman**: 18-22%\n- **Oprašivanje**: Djelomično samooplodna, bolje rodi uz oprašivače (Levantinka, Lastovka)\n\n## Prednosti\n- Prilagođena mediteranskoj klimi\n- Tolerantna na sušu\n- Dobra otpornost na niske temperature (do -8°C kratkoročno)\n- Redovita rodnost\n\n## Nedostaci\n- Osjetljiva na paunovo oko (Spilocaea oleagina)\n- Plodovi osjetljivi na maslinininu muhu\n- Alternativna rodnost u stresnim uvjetima\n\n## Uzgojne preporuke\n- Razmak sadnje: 6×5 m ili 7×5 m\n- Rezidba: Redovita zimska rezidba za prozračivanje krošnje\n- Zaštita: Preventivno bakreno prskanje u jesen (nakon berbe) i proljeće',
  'Najzastupljenija hrvatska autohtona sorta masline, poznata po okruglastom plodu i blagom voćnom ulju.',
  c.id, s.id, 'Agronomski fakultet', '2024-01-15', ARRAY['sorta', 'oblica', 'dalmacija', 'autohtona'], true
FROM knowledge_categories c, knowledge_sources s
WHERE c.slug = 'sorte' AND s.name = 'Agronomski fakultet Zagreb';

INSERT INTO knowledge_articles (title, content, summary, category_id, source_id, author, published_at, tags, is_published)
SELECT
  'Istarska bjelica — temelj istarskog masliniarstva',
  E'# Istarska bjelica\n\nIstarska bjelica je vodeća autohtona sorta Istre, poznata po izuzetno kvalitetnom ulju bogatom polifenolima.\n\n## Obilježja\n- **Stablo**: Bujno, uspravnog rasta\n- **Plod**: Srednje velik (2.5-4 g), ovalan, zelenkast do žućkast pri zrelosti\n- **Ulje**: Intenzivno voćno, gorko i ljuto (visoki polifenoli 300-600 mg/kg)\n- **Randman**: 15-19%\n- **Oprašivanje**: Potreban oprašivač (Buža, Leccino)\n\n## Prednosti\n- Vrhunska kvaliteta ulja (redovito ekstra djevičansko)\n- Vrlo visok sadržaj polifenola\n- Dobra otpornost na niske temperature\n- Pogodna za PDO "Istarsko ekstra djevičansko maslinovo ulje"\n\n## Nedostaci\n- Niži randman od nekih sorti\n- Osjetljiva na verticilijsko venuće\n- Zahtijeva oprašivača\n\n## Uzgojne preporuke\n- Razmak: 6×4 m (intenzivni) do 7×6 m (tradicionalni)\n- Berba: Rana berba (zeleni plodovi) za maksimalnu kvalitetu\n- Tlo: Preferira vapnenačka tla s dobrom drenažom',
  'Autohtona istarska sorta poznata po vrhunskom ulju s visokim polifenolima. Temelj PDO Istarskog ulja.',
  c.id, s.id, 'Institut za poljoprivredu i turizam Poreč', '2024-02-10', ARRAY['sorta', 'istarska-bjelica', 'istra', 'autohtona', 'pdo'], true
FROM knowledge_categories c, knowledge_sources s
WHERE c.slug = 'sorte' AND s.name = 'Institut za poljoprivredu i turizam Poreč';

INSERT INTO knowledge_articles (title, content, summary, category_id, source_id, author, published_at, tags, is_published)
SELECT
  'Levantinka — dalmatinska sorta za kvalitetna ulja',
  E'# Levantinka (Piculja)\n\nLevantinka je autohtona dalmatinska sorta, druga po zastupljenosti u Hrvatskoj nakon Oblice.\n\n## Obilježja\n- **Stablo**: Srednje bujno, otvorene krošnje\n- **Plod**: Mali (1.5-2.5 g), ovalan\n- **Ulje**: Srednje do intenzivno, gorko-ljuto, travnato\n- **Randman**: 20-25% (visok)\n- **Oprašivanje**: Dobar oprašivač za Oblicu\n\n## Prednosti\n- Visok randman ulja\n- Kvalitetno ulje s dobrim senzornim profilom\n- Razmjerno otporna na paunovo oko\n- Tolerantna na vjetar i sušu\n\n## Nedostaci\n- Mali plod otežava strojnu berbu\n- Osjetljiva na maslinininu muhu u kasnijoj berbi',
  'Autohtona dalmatinska sorta visokog randmana, dobar oprašivač za Oblicu.',
  c.id, s.id, 'Agronomski fakultet Split', '2024-03-05', ARRAY['sorta', 'levantinka', 'dalmacija', 'autohtona'], true
FROM knowledge_categories c, knowledge_sources s
WHERE c.slug = 'sorte' AND s.name = 'Agronomski fakultet Split';

-- Bolesti
INSERT INTO knowledge_articles (title, content, summary, category_id, source_id, author, published_at, tags, is_published)
SELECT
  'Paunovo oko — najčešća bolest maslina u Hrvatskoj',
  E'# Paunovo oko (Spilocaea oleagina)\n\nPaunovo oko je najraširenija gljivična bolest maslina u svim hrvatskim maslinarskim regijama.\n\n## Simptomi\n- Tamne okrugle mrlje na gornjoj strani lista s koncentričnim krugovima (nalik paununovom oku)\n- Promjer mrlja 2-10 mm\n- Zaraženi listovi žute i otpadaju\n- Jaka defolijacija slabi stablo i smanjuje rod\n\n## Uvjeti za razvoj\n- Vlažno i toplo vrijeme (optimum 15-20°C)\n- Kiša i rosa omogućuju širenje spora\n- Guste, slabo prozračene krošnje pogoduju bolesti\n\n## Zaštita\n### Preventivno\n- **Bakreni preparati** (bordoška juha, bakreni oksiklorid) — 2-3 tretiranja godišnje\n  - Jesen (nakon berbe, prije kiša): najvažnije tretiranje\n  - Proljeće (ožujak-travanj): prije cvatnje\n  - Kraj ljeta (ako je vlažno)\n- Rezidba za prozračivanje krošnje\n- Uklanjanje zaraženih grana\n\n### Kurativno\n- Nema učinkovitog kurativnog tretmana\n- Zaraženo lišće treba ukloniti\n- Redovita preventiva je ključna\n\n## Ekološka zaštita\n- Bakreni preparati dozvoljeni u ekološkoj proizvodnji (do 4 kg Cu/ha/god)\n- Sorte s većom otpornošću: Levantinka, Leccino',
  'Najčešća gljivična bolest maslina. Uzrokuje tamne mrlje na listovima i defolijaciju. Suzbija se bakrenim preparatima.',
  c.id, s.id, 'HAPIH', '2024-01-20', ARRAY['bolest', 'paunovo-oko', 'gljivica', 'bakar', 'zastita'], true
FROM knowledge_categories c, knowledge_sources s
WHERE c.slug = 'bolesti' AND s.name LIKE 'HAPIH%';

INSERT INTO knowledge_articles (title, content, summary, category_id, source_id, author, published_at, tags, is_published)
SELECT
  'Verticilijsko venuće — opasna bolest bez lijeka',
  E'# Verticilijsko venuće (Verticillium dahliae)\n\nVerticilijsko venuće je jedna od najopasnijih bolesti masline jer nema učinkovitog kemijskog tretmana.\n\n## Simptomi\n- Naglo sušenje pojedinačnih grana ili čitavih dijelova krošnje\n- Posmeđivanje provodnog tkiva (vidljivo na presjeku grane)\n- Venuće i sušenje listova koji ostaju na grani\n- Može zahvatiti čitavo stablo\n\n## Uzrok\n- Gljivica Verticillium dahliae živi u tlu\n- Inficira korijenje i širi se provodnim sustavom\n- Posebno opasna na tlima gdje su prethodno rasle rajčice, paprike, patlidžan ili pamuk\n\n## Mjere zaštite\n- **Prevencija je jedina opcija**\n- Sadnja na zdravom tlu (ne nakon povrtlarskih kultura)\n- Korištenje certificiranog sadnog materijala\n- Izbjegavati ozljeđivanje korijena pri obradi tla\n- Zaražena stabla: rezati suhe grane, dezinficirati alat\n- U teškim slučajevima: iskopati i spaliti zaraženo stablo\n- Solarizacija tla može smanjiti populaciju gljivice',
  'Opasna bolest bez kemijskog lijeka. Uzrokuje naglo sušenje grana. Prevencija je jedina opcija.',
  c.id, s.id, 'Agronomski fakultet Zagreb', '2024-02-15', ARRAY['bolest', 'verticilium', 'gljivica', 'venuce', 'tlo'], true
FROM knowledge_categories c, knowledge_sources s
WHERE c.slug = 'bolesti' AND s.name = 'Agronomski fakultet Zagreb';

-- Štetnici
INSERT INTO knowledge_articles (title, content, summary, category_id, source_id, author, published_at, tags, is_published)
SELECT
  'Maslinin moljac — ključni štetnik plodova',
  E'# Maslinin moljac (Prays oleae)\n\nMaslinin moljac je najvažniji štetnik masline. Ima tri generacije godišnje koje napadaju različite dijelove stabla.\n\n## Tri generacije\n\n### 1. Fillofagna generacija (listožder) — jesen/zima\n- Larve miniraju u listovima\n- Manja šteta, ali održava populaciju\n\n### 2. Antofagna generacija (cvijetožder) — proljeće\n- Larve se hrane cvjetnim pupovima i cvjetovima\n- Može uništiti do 90% cvjetova\n- **Najštetnija generacija**\n\n### 3. Karpofagna generacija (plodožder) — ljeto\n- Larve ulaze u plod i hrane se košticom/sjemenkom\n- Zaraženi plodovi otpadaju\n- Smanjuje prinos i kvalitetu ulja\n\n## Praćenje\n- McPhail lovke s diamonijevim fosfatom\n- Prag štetnosti: 5+ odraslih u lovci tjedno (u fazi ploda)\n- Feromenske lovke za praćenje leta\n\n## Suzbijanje\n- **Konvencionalno**: dimetoat, lambda-cihalotrin — prema pragu štetnosti\n- **Ekološko**: spinosad, Bacillus thuringiensis (Bt)\n- **Tretiranje**: u fazi cvjetnog pupa (antofagna) ili zametanja ploda (karpofagna)\n- Karenca: poštovati prije berbe!',
  'Najvažniji štetnik masline s tri generacije godišnje. Posebno opasna antofagna generacija koja napada cvjetove.',
  c.id, s.id, 'HAPIH', '2024-03-10', ARRAY['stetnik', 'moljac', 'prays-oleae', 'lovke', 'ipm'], true
FROM knowledge_categories c, knowledge_sources s
WHERE c.slug = 'stetnici' AND s.name LIKE 'HAPIH%';

-- Agrotehnika
INSERT INTO knowledge_articles (title, content, summary, category_id, source_id, author, published_at, tags, is_published)
SELECT
  'Rezidba masline — osnovna pravila',
  E'# Rezidba masline\n\nRezidba je jedna od najvažnijih agrotehničkih mjera u uzgoju maslina. Pravilna rezidba osigurava redovitu rodnost i zdravlje stabla.\n\n## Tipovi rezidbe\n\n### Zimska rezidba (siječanj-ožujak)\n- **Glavni tip rezidbe**\n- Obavlja se za mirovanja vegetacije\n- Uklanjanje suhih, bolesnih i prekrižanih grana\n- Prorjeđivanje krošnje za bolju prozračnost i osvjetljenje\n- Skraćivanje previsoko podignutih grana\n\n### Ljetna rezidba (lipanj-srpanj)\n- Uklanjanje vodopija (vertikalni izboji iz debla i grana)\n- Prorjeđivanje pretjerano gustih dijelova krošnje\n- Lakša rezidba za usmjeravanje rasta\n\n### Rezidba nakon berbe\n- Sanitarna rezidba oštećenih grana\n- Uklanjanje grana slomljenih pri berbi\n\n## Osnovna pravila\n1. **Masline rode na jednogodišnjem drvu** — ne skraćivati sve mlade grane\n2. **Cilj: otvorena, prozračna krošnja** — sunce treba doprijeti do svih dijelova\n3. **Odstranjivati**: vodopije, grane koje rastu prema unutra, suhe grane, prekrižane grane\n4. **Ne uklanjati više od 25-30% krošnje** u jednoj sezoni\n5. **Alat dezinficirati** između stabala (10% otopina varikine)\n6. **Rane veće od 5 cm** zaštititi voćarskim voskom\n\n## Pomlađivanje starih stabala\n- Postupna rezidba kroz 2-3 godine\n- Svake godine ukloniti 1/3 stare krošnje\n- Odabrati 3-4 jake mlade grane za novu krošnju\n- Nikad ne rezati sve odjednom (šok za stablo)',
  'Osnovna pravila zimske i ljetne rezidbe masline. Cilj je prozračna krošnja za redovitu rodnost.',
  c.id, s.id, 'Savjetodavna služba', '2024-01-25', ARRAY['rezidba', 'agrotehnika', 'zimska-rezidba', 'vodopije'], true
FROM knowledge_categories c, knowledge_sources s
WHERE c.slug = 'rezidba' AND s.name = 'Savjetodavna služba';

INSERT INTO knowledge_articles (title, content, summary, category_id, source_id, author, published_at, tags, is_published)
SELECT
  'Gnojidba masline prema analizi tla',
  E'# Gnojidba masline\n\nMasline su skromne biljke, ali za redovitu rodnost i kvalitetan plod trebaju uravnoteženu ishranu.\n\n## Osnovna gnojidba (zima/rano proljeće)\n\n### Dušik (N)\n- **Doza**: 0.5-1 kg N/stablo/godinu (ovisno o starosti i rodnosti)\n- **Kada**: Kraj zime (veljača-ožujak), prije početka vegetacije\n- **Oblik**: KAN (27% N) ili urea (46% N)\n- **Oprez**: Pretjerana gnojidba dušikom povećava osjetljivost na bolesti\n\n### Fosfor (P) i Kalij (K)\n- Prema analizi tla svake 2-3 godine\n- **P₂O₅**: 0.3-0.5 kg/stablo za tla siromašna fosforom\n- **K₂O**: 0.5-1 kg/stablo — kalij je važan za kvalitetu ulja\n\n## Folijarna gnojidba\n- Bor: Važan za cvatnju i oplodnju — prskanje 0.1-0.2% otopinom borova kiseline prije cvatnje\n- Željezno: Na vapnenačkim tlima s visokim pH (kloroza)\n- Magnezij: Ako analiza lista pokaže nedostatak\n\n## Organska gnojidba\n- Kompost: 20-40 kg/stablo svake 2-3 godine\n- Zaoravanje pokrovnih kultura (zelena gnojidba)\n- Komina od maslina: nakon kompostiranja\n\n## Tumačenje analize tla za masline\n| Element | Optimalno |\n|---|---|\n| pH | 6.5-8.0 |\n| Organska tvar | >2% |\n| P₂O₅ (mg/100g) | 10-20 |\n| K₂O (mg/100g) | 20-30 |\n| CaCO₃ | 5-25% |',
  'Preporuke za gnojidbu masline dušikom, fosforom i kalijem. Folijarna gnojidba borom za bolju cvatnju.',
  c.id, s.id, 'Agronomski fakultet Zagreb', '2024-02-20', ARRAY['gnojidba', 'tlo', 'analiza', 'dusik', 'fosfor', 'kalij', 'bor'], true
FROM knowledge_categories c, knowledge_sources s
WHERE c.slug = 'gnojidba-tlo' AND s.name = 'Agronomski fakultet Zagreb';

INSERT INTO knowledge_articles (title, content, summary, category_id, source_id, author, published_at, tags, is_published)
SELECT
  'Navodnjavanje masline — kada i koliko',
  E'# Navodnjavanje masline\n\nMaslina je prilagođena sušnim uvjetima, ali navodnjavanje značajno povećava prinos i kvalitetu plodova.\n\n## Kritična razdoblja\n1. **Cvatnja i zametanje plodova (svibanj-lipanj)** — deficit vode može uzrokovati otpadanje cvjetova i plodova\n2. **Rast ploda (srpanj-kolovoz)** — utječe na veličinu ploda i nakupljanje ulja\n3. **Pred berbu (rujan-listopad)** — umjeren stres može poboljšati kvalitetu ulja\n\n## Koliko vode?\n- **Mlado stablo (1-3 god)**: 20-40 L tjedno u sušnom razdoblju\n- **Odraslo stablo**: 50-100 L tjedno, ovisno o veličini i temperaturi\n- **ET₀ metoda**: Nadomjestiti 50-70% evapotranspiracije\n\n## Sustavi navodnjavanja\n### Kapanje (najpreporučljivije)\n- 2-4 kapaljke po stablu\n- Protok: 4-8 L/h po kapaljki\n- Trajanje: 2-4 sata, 1-3 puta tjedno\n\n## Kada navodnjivati?\n- Kad nema kiše 7+ dana i temperatura >25°C\n- Kad VPD (deficit tlaka vodene pare) prelazi 2 kPa\n- Ujutro ili navečer (manje isparavanje)\n\n## Kad NE navodnjivati?\n- 2-3 tjedna prije berbe (poboljšava koncentraciju ulja)\n- Za vrijeme kiše ili neposredno nakon nje\n- U fazi otvrdnjavanja koštice (blagi stres je koristan)',
  'Kritična razdoblja za navodnjavanje masline, preporučene količine vode i sustavi kap po kap.',
  c.id, s.id, 'Institut za poljoprivredu i turizam Poreč', '2024-04-01', ARRAY['navodnjavanje', 'kapanje', 'et0', 'voda', 'susa'], true
FROM knowledge_categories c, knowledge_sources s
WHERE c.slug = 'navodnjavanje' AND s.name = 'Institut za poljoprivredu i turizam Poreč';

INSERT INTO knowledge_articles (title, content, summary, category_id, source_id, author, published_at, tags, is_published)
SELECT
  'Kvaliteta maslinovog ulja — kategorije i analiza',
  E'# Kvaliteta maslinovog ulja\n\nKvaliteta maslinovog ulja određena je kemijskim i senzornim parametrima prema EU Uredbi 2022/2104.\n\n## Kategorije\n\n### Ekstra djevičansko maslinovo ulje\n- **Kiselost**: ≤ 0.8% (oleinska kiselina)\n- **Peroksidni broj**: ≤ 20 meq O₂/kg\n- **K232**: ≤ 2.50\n- **K270**: ≤ 0.22\n- **Senzorna ocjena**: medijan voćnosti > 0, medijan pogrešaka = 0\n- **Najviša kategorija** — zahtijeva savršen postupak od berbe do prešanja\n\n### Djevičansko maslinovo ulje\n- Kiselost ≤ 2.0%, senzorna pogreška ≤ 3.5\n\n### Lampante\n- Kiselost > 2.0% ili senzorna pogreška > 3.5\n- Nije za izravnu konzumaciju — mora se rafinirati\n\n## Čimbenici kvalitete\n\n### Pozitivni\n- Rana berba (zeleni do polu-obojeni plodovi)\n- Brza prerada (unutar 24 sata od berbe)\n- Niska temperatura prešanja (hladno prešanje ≤27°C)\n- Visok sadržaj polifenola (>250 mg/kg)\n\n### Negativni\n- Kasna berba (prezreli plodovi)\n- Oštećeni ili bolesni plodovi\n- Dugo čekanje na preradu\n- Visoka temperatura prešanja\n- Nepravilno skladištenje (svjetlo, zrak, toplina)\n\n## Polifenoli\n- EU health claim: >250 mg/kg polifenola\n- Sorte bogate polifenolima: Istarska bjelica (300-600), Oblica (100-300)\n- Opadaju s dozrijevanjem ploda',
  'Kategorije maslinovog ulja prema EU standardima. Parametri za ekstra djevičansko ulje i čimbenici kvalitete.',
  c.id, s.id, 'HAPIH', '2024-03-15', ARRAY['kvaliteta', 'ulje', 'ekstra-djevicansko', 'kiselost', 'polifenoli', 'eu'], true
FROM knowledge_categories c, knowledge_sources s
WHERE c.slug = 'kvaliteta-ulja' AND s.name LIKE 'HAPIH%';

INSERT INTO knowledge_articles (title, content, summary, category_id, source_id, author, published_at, tags, is_published)
SELECT
  'Ekološka proizvodnja maslina — pravila i certifikacija',
  E'# Ekološka proizvodnja maslina\n\nEkološka (organska) proizvodnja maslina podliježe EU Uredbi 2018/848 i nacionalnim propisima.\n\n## Osnovna pravila\n\n### Zaštita bilja\n- **Dozvoljeno**: bakreni preparati (do 4 kg Cu/ha/god), sumpor, Bacillus thuringiensis, spinosad, piretrin, mineralna ulja\n- **Zabranjeno**: sintetski pesticidi, herbicidi, regulatori rasta\n- **Preventiva**: otporne sorte, rezidba za prozračnost, lovke, biološka kontrola\n\n### Gnojidba\n- **Dozvoljeno**: kompost, stajnjak, koštano brašno, kamena fosfatna gnojiva, kalijeve soli\n- **Zabranjeno**: sintetska mineralna gnojiva, kanalizacijski mulj\n\n### Obrada tla\n- Pokrovne kulture (djetelina, grahorica) umjesto herbicida\n- Košnja i mulčiranje\n- Mehanička obrada tla\n\n## Certifikacija\n1. Prijaviti se kod ovlaštenog kontrolnog tijela\n2. **Prijelazno razdoblje**: 3 godine za trajne nasade (masline)\n3. Godišnji pregledi i uzorkovanje\n4. Vođenje evidencije svih zahvata\n5. Oznaka: "HR-EKO-xx" + EU logo\n\n## Potpore\n- IAKS potpore za ekološku proizvodnju\n- Viši iznos potpore nego za konvencionalnu\n- Rok za prijavu: obično travanj-svibanj',
  'Pravila ekološke proizvodnje maslina: dozvoljena i zabranjena sredstva, certifikacija i potpore.',
  c.id, s.id, 'Ministarstvo poljoprivrede', '2024-04-10', ARRAY['ekoloska', 'organska', 'certifikacija', 'bakar', 'eu-uredba'], true
FROM knowledge_categories c, knowledge_sources s
WHERE c.slug = 'eko-proizvodnja' AND s.name = 'Ministarstvo poljoprivrede';
