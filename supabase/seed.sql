-- Generated from src/data/facilities.ts – real Pirkanmaa facilities from LIPAS. Do not edit by hand.
begin;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('505804', 'Hervannan uimahalli', 'swimming_hall', 'public', 'city', 'Torisevanraitti 7', '33720', 'Tampere', 61.4532487664996, 23.8431132519138, 'https://www.tampere.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahallit-ja-maauimala/hervannan-uimahalli.html', '040 752 9610', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/505804', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'swimming' from facilities where lipas_id = '505804' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('505947', 'Pyynikin uimahalli', 'swimming_hall', 'public', 'city', 'Kortelahdenkatu 26', '33230', 'Tampere', 61.4980302178021, 23.7459661394345, 'https://www.tampere.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahallit-ja-maauimala/pyynikin-uimahalli.html', null, true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/505947', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'swimming' from facilities where lipas_id = '505947' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('505972', 'Tampereen uintikeskus', 'swimming_hall', 'public', 'city', 'Joukahaisenkatu 7A', '33540', 'Tampere', 61.4990968687062, 23.8054817123693, 'https://www.tampere.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahallit-ja-maauimala/uintikeskus.html', null, true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/505972', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'swimming' from facilities where lipas_id = '505972' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('505980', 'Tesoman uimahalli', 'swimming_hall', 'public', 'city', 'Tuomarinkatu 7', '33310', 'Tampere', 61.5099244757543, 23.6162110486369, 'https://www.tampere.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahallit-ja-maauimala/tesoman-uimahalli.html', null, true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/505980', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'swimming' from facilities where lipas_id = '505980' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('602802', 'Tampereen Maauimala', 'outdoor_pool', 'public', 'city', 'Joukahaisenkatu 7 B', '33540', 'Tampere', 61.49927016014247, 23.804076496888396, 'https://www.tampere.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahallit-ja-maauimala/tampereen-maauimala.html', null, false, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/602802', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'swimming' from facilities where lipas_id = '602802' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('505868', 'Kangasalan uimahalli Kuohu', 'swimming_hall', 'public', 'city-main-owner', 'Kirkkojärventie 4', '36200', 'Kangasala', 61.461470898055, 24.0713752748339, 'https://www.kangasalanuimahalli.fi', '03 3640 501', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/505868', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'swimming' from facilities where lipas_id = '505868' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('505917', 'Nokian uimahalli', 'swimming_hall', 'public', 'city', 'Välikatu 24', '37100', 'Nokia', 61.4788516837692, 23.5140880312776, 'https://www.nokiankaupunki.fi/', '+358 40 844 3955', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/505917', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'swimming' from facilities where lipas_id = '505917' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('505994', 'Valkeakosken uimahalli', 'swimming_hall', 'public', 'city', 'Apiankatu 7', '37600', 'Valkeakoski', 61.2651895932382, 24.0368838719505, 'https://www.valkeakoski.fi', '040 335 6806', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/505994', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'swimming' from facilities where lipas_id = '505994' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('506005', 'Ylöjärven urheilutalon uimahalli', 'swimming_hall', 'public', 'city', 'Koulutie 6', '33470', 'Ylöjärvi', 61.5514918841329, 23.59130174369201, 'https://www.ylojarvi.fi/', '040 133 1482', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/506005', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'swimming' from facilities where lipas_id = '506005' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('614616', 'Vesimaailma Louhi', 'swimming_hall', 'public', 'city-main-owner', 'Ideaparkinkatu 4', '37570', 'Lempäälä', 61.36371508097331, 23.79530464414054, 'https://vesimaailmalouhi.fi/', '050 536 3740', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/614616', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'swimming' from facilities where lipas_id = '614616' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('89868', 'Hakametsän jäähalli', 'ice_rink', 'public', 'city', 'Keltinkatu 2', '33530', 'Tampere', 61.495896954929, 23.8241614974419, 'https://www.tampere.fi/liikunta/liikuntapaikat/jaahallit', '03 5653 4300', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/89868', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'ice_hockey' from facilities where lipas_id = '89868' on conflict do nothing;
insert into facility_sports (facility_id, sport_id) select id, 'ice_skating' from facilities where lipas_id = '89868' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('89881', 'Hervannan jäähalli', 'ice_rink', 'public', 'city', 'Ruovedenkatu 1', '33720', 'Tampere', 61.4547281926113, 23.8370667563576, 'https://www.tampere.fi/liikunta/liikuntapaikat/jaahallit', '03 5653 4300', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/89881', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'ice_hockey' from facilities where lipas_id = '89881' on conflict do nothing;
insert into facility_sports (facility_id, sport_id) select id, 'ice_skating' from facilities where lipas_id = '89881' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('529628', 'Tesoman jäähalli', 'ice_rink', 'public', 'city', 'Tuomarinkatu 7', '33310', 'Tampere', 61.5106062357947, 23.6151151894701, 'https://www.tampere.fi/liikunta/liikuntapaikat/jaahallit', '03 5653 4300', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/529628', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'ice_hockey' from facilities where lipas_id = '529628' on conflict do nothing;
insert into facility_sports (facility_id, sport_id) select id, 'ice_skating' from facilities where lipas_id = '529628' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('608095', 'Nokia Arena', 'multi_arena', 'private', 'company-ltd', 'Kansikatu 3', '33100', 'Tampere', 61.49352337881735, 23.77408045868773, 'https://www.nokiaarena.fi', null, true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/608095', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'ice_hockey' from facilities where lipas_id = '608095' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('89773', 'Sentteri', 'ice_rink', 'private', 'company-ltd', 'Santaharjuntie 40', '33710', 'Tampere', 61.4734931333127, 23.8677120195898, 'https://www.sentteritampere.fi', '040 723 9249', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/89773', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'ice_hockey' from facilities where lipas_id = '89773' on conflict do nothing;
insert into facility_sports (facility_id, sport_id) select id, 'ice_skating' from facilities where lipas_id = '89773' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('609927', 'Padel Tampere / Hervanta', 'padel_hall', 'private', 'company-ltd', 'Väkipyöränkatu 8', '33720', 'Tampere', 61.45775521759323, 23.859369495000184, 'https://padeltampere.fi/klubit/hervanta/', '010 508 5610', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/609927', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'padel' from facilities where lipas_id = '609927' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('607439', 'Padel Tampere / Linnainmaa', 'padel_hall', 'private', 'company-ltd', 'Korpikodinkatu 3', '33580', 'Tampere', 61.49560923202244, 23.893161308606512, 'https://padeltampere.fi/klubit/linnainmaa/', '010 508 5610', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/607439', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'padel' from facilities where lipas_id = '607439' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('607440', 'Padel Tampere / Lielahti', 'padel_hall', 'private', 'company-ltd', 'Suokorvenkatu 2', '33400', 'Tampere', 61.524476992814286, 23.65477018869281, 'https://padeltampere.fi/klubit/lielahti/', '010 508 5610', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/607440', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'padel' from facilities where lipas_id = '607440' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('607443', 'Padel Tampere / Linnakallio', 'padel_hall', 'private', 'company-ltd', 'Autokeskuksentie 12', '33960', 'Pirkkala', 61.45096206710644, 23.688458488895385, 'https://padeltampere.fi/klubit/linnakallio/', '010 508 5610', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/607443', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'padel' from facilities where lipas_id = '607443' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('607407', 'Padel Factory', 'padel_hall', 'private', 'company-ltd', 'Vestonkulma 2', '33580', 'Tampere', 61.482141027988966, 23.907724404092594, 'https://www.padelfactory.fi/', '040 220 7981', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/607407', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'padel' from facilities where lipas_id = '607407' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('607774', 'Padel West', 'padel_hall', 'private', 'company-ltd', 'Teerivuorenkatu 14', '33300', 'Tampere', 61.50241841209818, 23.620489080753497, 'https://padelwest.fi/', '040 865 5217', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/607774', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'padel' from facilities where lipas_id = '607774' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('607321', 'PDL Center Ideapark', 'padel_hall', 'private', 'company-ltd', 'Ideaparkinkatu 4', '37550', 'Lempäälä', 61.365549037912004, 23.79928918153661, 'https://pdlcenter.fi/center/ideapark/', '0449 307 246', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/607321', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'padel' from facilities where lipas_id = '607321' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('607513', 'Padel Nokia', 'padel_hall', 'private', 'company-ltd', 'Hallitie 11', '37140', 'Nokia', 61.471141745817896, 23.467709298864136, 'https://padelnokia.fi/', '050 5055 876', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/607513', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'padel' from facilities where lipas_id = '607513' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('609700', 'Lentolan Padel', 'padel_hall', 'private', 'company-ltd', 'Lentolantie 13', '36220', 'Kangasala', 61.47590993383117, 23.983193898163652, 'https://lentolanpadel.fi/', '044 975 4507', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/609700', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'padel' from facilities where lipas_id = '609700' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('89279', 'Tampereen Tenniskeskus', 'racket_centre', 'private', 'company-ltd', 'Toimelankatu 8', '33560', 'Tampere', 61.5083549493905, 23.8450643929375, 'https://www.tampereentenniskeskus.fi/', '03 3138 4300', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/89279', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'tennis' from facilities where lipas_id = '89279' on conflict do nothing;
insert into facility_sports (facility_id, sport_id) select id, 'padel' from facilities where lipas_id = '89279' on conflict do nothing;
insert into facility_sports (facility_id, sport_id) select id, 'badminton' from facilities where lipas_id = '89279' on conflict do nothing;
insert into facility_sports (facility_id, sport_id) select id, 'squash' from facilities where lipas_id = '89279' on conflict do nothing;
insert into facility_sports (facility_id, sport_id) select id, 'floorball' from facilities where lipas_id = '89279' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('522607', 'Näsihalli', 'tennis', 'private', 'company-ltd', 'Pirkankatu 30', '33230', 'Tampere', 61.4989191284406, 23.7302622254591, 'https://nasihalli.fi/', null, true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/522607', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'tennis' from facilities where lipas_id = '522607' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('522608', 'Pyynikin tenniskentät', 'tennis', 'private', 'company-ltd', 'Jalkasaarentie 6', '33230', 'Tampere', 61.49220710930684, 23.732070755387888, 'https://www.pyynikkitennis.fi/', null, false, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/522608', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'tennis' from facilities where lipas_id = '522608' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('88250', 'Kaupin tenniskentät', 'tennis', 'public', 'city', 'Kuntokatu 5', '33520', 'Tampere', 61.5082245624868, 23.8078376724216, 'https://www.tampere.fi/liikunta', '03 5653 4300', false, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/88250', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'tennis' from facilities where lipas_id = '88250' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('89277', 'Kangasalan tennishalli', 'tennis', 'private', 'company-ltd', 'Finnentie 41', '36200', 'Kangasala', 61.4639082884238, 24.0451259116677, 'https://www.kangasalantennispuisto.fi/', '040 776 1921', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/89277', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'tennis' from facilities where lipas_id = '89277' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('508517', 'Raholan Sulkis', 'racket_centre', 'private', 'company-ltd', 'Teerivuorenkatu 14', '33300', 'Tampere', 61.5022009658828, 23.6208565175091, 'https://www.raholansulkis.fi/', '050 505 3335', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/508517', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'badminton' from facilities where lipas_id = '508517' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('519607', 'Nokian Liikuntakeskus', 'racket_centre', 'private', 'company-ltd', 'Ilkantie 18', '37150', 'Nokia', 61.4907890792186, 23.5283369034308, 'https://www.nokianliikuntakeskus.fi/', '040 965 5206', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/519607', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'badminton' from facilities where lipas_id = '519607' on conflict do nothing;
insert into facility_sports (facility_id, sport_id) select id, 'squash' from facilities where lipas_id = '519607' on conflict do nothing;
insert into facility_sports (facility_id, sport_id) select id, 'floorball' from facilities where lipas_id = '519607' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('508529', 'Ylöjärven Liikuntakeskus', 'racket_centre', 'private', 'company-ltd', 'Elotie 14', '33470', 'Ylöjärvi', 61.5574290024492, 23.5796262001347, 'https://www.ylojarvenliikuntakeskus.fi', '03 348 6441', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/508529', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'badminton' from facilities where lipas_id = '508529' on conflict do nothing;
insert into facility_sports (facility_id, sport_id) select id, 'floorball' from facilities where lipas_id = '508529' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('79793', 'Pyynikin palloiluhalli', 'sports_hall', 'public', 'city', 'Ammattikoulunkatu 20', '33230', 'Tampere', 61.4975474368731, 23.7338789886703, 'https://www.tampere.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/pyynikin-palloiluhalli.html', '03 5653 4300', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/79793', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'basketball' from facilities where lipas_id = '79793' on conflict do nothing;
insert into facility_sports (facility_id, sport_id) select id, 'volleyball' from facilities where lipas_id = '79793' on conflict do nothing;
insert into facility_sports (facility_id, sport_id) select id, 'floorball' from facilities where lipas_id = '79793' on conflict do nothing;
insert into facility_sports (facility_id, sport_id) select id, 'futsal' from facilities where lipas_id = '79793' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('522571', 'Tesoman palloiluhalli', 'sports_hall', 'public', 'city', 'Tesoman valtatie 46', '33310', 'Tampere', 61.5085136496175, 23.6274816472255, 'https://www.tampere.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/tesoman-palloiluhalli.html', null, true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/522571', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'basketball' from facilities where lipas_id = '522571' on conflict do nothing;
insert into facility_sports (facility_id, sport_id) select id, 'volleyball' from facilities where lipas_id = '522571' on conflict do nothing;
insert into facility_sports (facility_id, sport_id) select id, 'floorball' from facilities where lipas_id = '522571' on conflict do nothing;
insert into facility_sports (facility_id, sport_id) select id, 'futsal' from facilities where lipas_id = '522571' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('88936', 'Ikurin liikuntahalli', 'sports_hall', 'public', 'city', 'Tesomankatu 33', '33310', 'Tampere', 61.5029935928147, 23.5988652342945, 'https://www.tampere.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/ikurin-liikuntahalli.html', '040 801 6357', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/88936', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'gymnastics' from facilities where lipas_id = '88936' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('89037', 'Tampereen Messu- ja Urheilukeskus', 'multi_arena', 'private', 'company-ltd', 'Ilmailunkatu 20', '33900', 'Tampere', 61.4641151473293, 23.7323505621921, 'https://messujaurheilukeskus.fi/', '0207 701 260', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/89037', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'football' from facilities where lipas_id = '89037' on conflict do nothing;
insert into facility_sports (facility_id, sport_id) select id, 'floorball' from facilities where lipas_id = '89037' on conflict do nothing;
insert into facility_sports (facility_id, sport_id) select id, 'basketball' from facilities where lipas_id = '89037' on conflict do nothing;
insert into facility_sports (facility_id, sport_id) select id, 'athletics' from facilities where lipas_id = '89037' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('605616', 'Kauppi Sports Center', 'sports_hall', 'private', 'company-ltd', 'Kuntokatu 17', '33520', 'Tampere', 61.508359247915244, 23.807853852927423, 'https://kauppisportscenter.fi/', '050 390 5000', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/605616', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'basketball' from facilities where lipas_id = '605616' on conflict do nothing;
insert into facility_sports (facility_id, sport_id) select id, 'floorball' from facilities where lipas_id = '605616' on conflict do nothing;
insert into facility_sports (facility_id, sport_id) select id, 'volleyball' from facilities where lipas_id = '605616' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('521312', 'Tamppi Areena', 'sports_hall', 'private', 'company-ltd', 'Korkeakoulunkatu 12', '33720', 'Tampere', 61.4497878327222, 23.862190071774, 'https://sites.tuni.fi/sportuni/liikuntakeskukset/hervanta/', '050 461 9760', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/521312', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'basketball' from facilities where lipas_id = '521312' on conflict do nothing;
insert into facility_sports (facility_id, sport_id) select id, 'volleyball' from facilities where lipas_id = '521312' on conflict do nothing;
insert into facility_sports (facility_id, sport_id) select id, 'floorball' from facilities where lipas_id = '521312' on conflict do nothing;
insert into facility_sports (facility_id, sport_id) select id, 'gym' from facilities where lipas_id = '521312' on conflict do nothing;
insert into facility_sports (facility_id, sport_id) select id, 'climbing' from facilities where lipas_id = '521312' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('89205', 'Spiral-halli', 'sports_hall', 'private', 'company-ltd', 'Juvankatu 16', '33710', 'Tampere', 61.473077603572, 23.8700963821497, 'https://spiraltampere.fi/', '03 356 1733', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/89205', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'floorball' from facilities where lipas_id = '89205' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('514831', 'Beach Halli Finland', 'beach_hall', 'private', 'company-ltd', 'Vestonkulma 1', '33580', 'Tampere', 61.4824160705259, 23.9090011780469, 'https://www.beach-halli.fi', '050 462 7186', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/514831', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'beach_volley' from facilities where lipas_id = '514831' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('603285', 'Ylöjärven Ilves Areena', 'multi_arena', 'private', 'company-ltd', 'Ulkoilijantie 3', '33480', 'Ylöjärvi', 61.556076014825, 23.58439378983001, 'https://www.ylojarvenurheiluhallit.fi/', null, true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/603285', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'football' from facilities where lipas_id = '603285' on conflict do nothing;
insert into facility_sports (facility_id, sport_id) select id, 'floorball' from facilities where lipas_id = '603285' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('510805', 'Tampereen kiipeilykeskus Nekala', 'climbing', 'private', 'company-ltd', 'Mäntyhaantie 2b', '33800', 'Tampere', 61.4806401911901, 23.7842298932258, 'https://www.tampereenkiipeilykeskus.fi', '010 420 4422', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/510805', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'climbing' from facilities where lipas_id = '510805' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('603068', 'Tampereen kiipeilykeskus Lielahti', 'climbing', 'private', 'company-ltd', 'Harjuntausta 4', '33400', 'Tampere', 61.51489389147687, 23.67131494577741, 'https://www.tampereenkiipeilykeskus.fi/', '010 420 4421', true, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/603068', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'climbing' from facilities where lipas_id = '603068' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('522417', 'Tampereen stadion (Ratina)', 'stadium', 'public', 'city', 'Ratinan rantatie 1', '33100', 'Tampere', 61.492792, 23.764548, 'https://www.tampere.fi/kulttuuri-ja-vapaa-aika/liikunta.html', '040 575 6840', false, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/522417', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'football' from facilities where lipas_id = '522417' on conflict do nothing;
insert into facility_sports (facility_id, sport_id) select id, 'athletics' from facilities where lipas_id = '522417' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('613331', 'Tammelan stadion', 'stadium', 'public', 'city', 'Tammelankatu 25', '33500', 'Tampere', 61.50033268282081, 23.78537412637055, 'https://www.tampere.fi/liikunta/liikuntapaikat/tammelan-stadion', null, false, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/613331', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'football' from facilities where lipas_id = '613331' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('87613', 'Kaupin pesäpallostadion', 'stadium', 'public', 'city', 'Kuntokatu 5', '33520', 'Tampere', 61.5086617106807, 23.8113147996539, 'https://www.tampere.fi/liikunta', '03 5653 4300', false, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/87613', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'pesapallo' from facilities where lipas_id = '87613' on conflict do nothing;
insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values ('76149', 'Hervannan keskusurheilukenttä', 'athletics_field', 'public', 'city', 'Lindforsinkatu 15', '33720', 'Tampere', 61.4492130705854, 23.8387310344211, 'https://www.tampere.fi/liikunta', '040 753 0694', false, false, 'LIPAS', 'https://api.lipas.fi/v2/sports-sites/76149', '2026-12-09', 'external')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;
insert into facility_sports (facility_id, sport_id) select id, 'athletics' from facilities where lipas_id = '76149' on conflict do nothing;
insert into facility_sports (facility_id, sport_id) select id, 'football' from facilities where lipas_id = '76149' on conflict do nothing;
insert into facility_sports (facility_id, sport_id) select id, 'running' from facilities where lipas_id = '76149' on conflict do nothing;
commit;
