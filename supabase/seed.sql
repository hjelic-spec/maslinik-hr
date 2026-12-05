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
