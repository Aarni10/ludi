# Pelit, kaverit, viestit ja statistiikka

_Päivitetty 9.12.2026. Toteutettu olemassa olevaan LUDI-sovellukseen: arkkitehtuuri (React + Zustand + Supabase-skeema) säilyi ennallaan._

## Mitä tehtiin

| Osa | Mitä toimii nyt | Missä |
| --- | --- | --- |
| **Paikan Pelit-osio** | Liikuntapaikan sivulla omat välilehdet julkisille ja yksityisille peleille. Pelikortissa laji, aika, kenttä, järjestäjä, osallistujien kuvat, määrä ja vapaat paikat, hinta pelaajaa kohden, taso ja tila (avoin, täynnä, käynnissä, päättynyt, peruttu, poistettu). | `components/games/VenueGames.tsx`, `GameCard.tsx` |
| **Pelin sivu** | Toiminnot: liity (maksullisessa pelissä hinnat ja ehdot ensin), poistu (palautus ehtojen mukaan), jonotuslista, profiilit, viesti järjestäjälle, kutsu kavereita, jaa, lisää kalenteriin (.ics) ja pelin chat. Järjestäjän työkalut: liittymispyynnöt, kutsulinkki, merkitse pelatuksi (kuka oikeasti pelasi) ja peru. | `pages/GameDetailPage.tsx` |
| **Yksityiset pelit** | Eivät näy listoissa, kartalla, haussa eivätkä ulkopuolisille. Peliin pääsee kutsulla, järjestäjän kytkemällä kutsulinkillä tai järjestäjän hyväksymällä pyynnöllä. Ulkopuolinen näkee vain lukitun näkymän. | `lib/games.ts` (`canSeeGame`, `joinBlocker`) |
| **Luo peli (10 vaihetta)** | Vaiheet: paikka ja kenttä, aika, näkyvyys, laji, otsikko, pelaajamäärä, taso, maksu, kutsut ja vahvistus. LUDI-kumppanipaikoissa kenttä varataan samalla (varaus ja peli on linkitetty), eikä samaa kenttää voi varata päällekkäin. Muissa paikoissa peli näyttää "varaa paikan omasta järjestelmästä", eikä LUDI koskaan väitä varausta vahvistetuksi. | `pages/CreateGamePage.tsx`, `lib/games.ts` (`courtConflict`) |
| **Yrityksen pelit** | Yrityksen hallintapaneelissa on Pelit-välilehti: tulevat ja menneet pelit omissa paikoissa, määrät ja yrityksen omat pelit. Yritys voi piilottaa tai poistaa julkisen pelin (syy kirjataan). Yksityisiä pelejä ja keskusteluja yritys ei voi muuttaa. | `pages/business/BusinessGames.tsx` |
| **Kaverit** | Kaverilista ja haku. Välilehdet Kaikki, Saapuneet, Lähetetyt ja Ehdotetut. Ehdotukset perustuvat yhteisiin peleihin, yhteisiin kavereihin ja lajeihin, eivätkä koskaan sisällä estettyjä. Pyynnön voi hyväksyä, hylätä tai perua, kaverin poistaa, ja käyttäjän voi estää tai ilmiantaa. | `pages/social/FriendsPage.tsx`, `lib/social.ts` |
| **Profiilit** | Profiilikuva, käyttäjänimi ja esittely. Yksityisyysasetukset: julkinen tai yksityinen profiili, oikea nimi, aktiivisuus ja tilastot. Yksityisen profiilin tiedot näkyvät vain kavereille, eikä estetylle näy mitään. | `pages/social/UserProfilePage.tsx`, `SettingsPage.tsx` |
| **Viestit** | Kahdenkeskiset keskustelut, lukemattomien merkintä ja otsakkeen laskuri, "Nähty"-kuittaus, päivämääräerottimet ja viestihistoria. Pelikutsu näkyy viestissä korttina, joka avaa pelin ja jossa voi hyväksyä tai hylätä. Estetyt eivät voi viestiä toisilleen. | `pages/social/MessagesPage.tsx`, `components/ChatView.tsx` |
| **Kutsu pelaamaan** | Kutsun voi tehdä olemassa olevaan tai uuteen peliin, ja kerralla voi kutsua useita kavereita. Tarkistukset: vain kaverit, ei estettyjä, ei tuplakutsuja eikä enempää kutsuja kuin vapaita paikkoja. Täyteen peliin hyväksytty kutsu jää odottamaan. | `components/social/InviteToPlaySheet.tsx` |
| **Statistiikka** | Neljä aikaväliä: kaikki, tämä vuosi, tämä kuukausi ja 30 päivää. Yleiskatsaus, pelikumppanit, lajit (kaavio ja lajikohtainen erittely), suosikkipaikat ja aktiivisuus (pelit ja tunnit kuukausittain, parhaat kuukaudet, lajijakauma). Saavutukset: ensimmäinen peli, 10 peliä, 50 peliä, ensimmäinen järjestetty peli, uusi laji ja 10 paikkaa. | `pages/social/StatsPage.tsx`, `lib/stats.ts` |
| **Navigointi** | Kaverit, Viestit ja Statistiikka löytyvät profiilivalikosta ja profiilin pikalinkeistä. Viestit näkyvät myös otsakkeen kuvakkeena. Alavalikkoon ei tullut uusia välilehtiä. | `components/layout/AppShell.tsx` |

**Tilastot lasketaan vain oikeista LUDI-peleistä.** Mukaan lasketaan vain pelit, jotka pidettiin (merkitty pelatuksi tai päättyneet) ja joissa käyttäjä oli mukana. Perutut, poistetut, pelkät kutsut, poissaolot (järjestäjä merkitsi, ettei pelannut) ja peliehdotukset eivät näy tilastoissa. Satunnaisia tai keksittyjä lukuja ei käytetä. Demokäyttäjän pelihistoria on demodataa, ja se on merkitty sellaiseksi.

## Mikä on simuloitua (merkitty sovelluksessa)

* **Kaikki käyttäjät, pelit, viestit ja kaverit ovat demodataa.** Ne tallentuvat selaimen paikalliseen muistiin, ja sama demo-data on kaikilla laitteen välilehdillä. Kirjautumissivulla voi vaihtaa demokäyttäjää ("Vaihda demokäyttäjää"). Jokainen välilehti voi olla eri käyttäjä, joten kahden ihmisen käyttöä voi kokeilla yhdellä koneella.
* **"Reaaliaikaisuus" toimii saman selaimen välilehtien välillä**: kun yksi lähettää viestin tai liittyy peliin, muut välilehdet päivittyvät heti. Eri laitteiden välillä se vaatii Supabasen (katso alla).
* **Maksut ovat simuloituja.** Korttitietoja ei kysytä eikä tallenneta.
* **Kumppanipaikkojen vapaat vuorot ovat simuloituja**, ja ne on merkitty merkinnällä "Simuloitu demosaatavuus".
* **Yritysrooli on laitekohtainen demonäkymä** (Developer Mode → roolien esikatselu). Oikea yritysoikeus tarkistetaan tietokannassa.

## Supabase: valmiina, mutta ei vielä kytketty käyttöliittymään

Tiedosto `supabase/migrations/20261209100000_social_games_stats.sql` sisältää:

* **Taulut ja sarakkeet:** pelien kenttä- ja varauslinkki, varauksen tila, järjestävä yritys, piilotus ja poisto, `game_invites`, `game_invite_links` (token omassa taulussaan, jotta se ei näy pelitaulun kautta), `game_join_requests`, osallistumisen kirjaus, kaverisuhteiden hylkäys ja vastausaika, keskustelujen luettu-tila, viestityyppi (teksti tai pelikutsu) sekä profiilin käyttäjänimi, esittely ja yksityisyysvalinnat.
* **Päällekkäiset kenttävaraukset estetään tietokannassa** (`btree_gist`-exclusion constraint).
* **RLS:**
  * Yksityiset pelit, niiden osallistujat ja joukkueet näkyvät vain järjestäjälle, osallistujille ja kutsutuille.
  * Viestit näkyvät vain keskustelun osapuolille, ja estetty ei voi lähettää.
  * Profiilit näkyvät julkisina tai kavereille.
  * Pelin tilaa, varausta ja yritysmoderointia ei voi muuttaa suoraan, vaan muutokset tehdään palvelinfunktioiden kautta. Sarakekohtaiset oikeudet rajaavat, mitä järjestäjä voi muokata.
* **Palvelinfunktiot (security definer):**
  * Pelit: `create_game`, `join_game`, `leave_game`, `request_to_join`, `decide_join_request`, `set_invite_link`, `send_game_invites`, `respond_game_invite`, `cancel_game`, `complete_game` ja `venue_moderate_game`.
  * Kaverit ja viestit: `send_friend_request`, `respond_friend_request`, `open_direct_thread`, `mark_thread_read` ja `my_unread_counts`.
  * Profiilit ja tilastot: `profile_cards` ja `user_stats`.
* **Estäminen** poistaa kaveruuden, peruu odottavat kutsut ja siivoaa ilmoitukset (trigger).
* **Realtime-julkaisu** kattaa viestit, kutsut, kaverisuhteet, ilmoitukset ja osallistujat. Realtime noudattaa RLS-sääntöjä.

**Testattu:** `bash supabase/tests/run-local.sh` ajaa molemmat migraatiot tyhjään PostgreSQL 16:een ja tekee 56 tarkistusta (`supabase/tests/social_games.test.sql`). Kaikki menevät läpi.

**Puuttuu vielä:** käyttöliittymä lukee ja kirjoittaa edelleen paikallista demomuistia. Supabase-versio vaatii:

1. Supabase-projektin (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`), migraatioiden ajon ja `supabase/seed.sql`:n.
2. Tietokerroksen, joka kutsuu yllä olevia funktioita ja tilaa Realtime-kanavat (viestit, kutsut ja ilmoitukset). Tätä ei ole vielä tehty.
3. Profiilikuvien tallennuksen Supabase Storageen. Nyt kuva on pienennetty ja tallennettu vain laitteelle.
4. Oikeat maksut (Stripe Connect tai vastaava) ja palautukset webhookien kautta.
5. Push-ilmoitukset (VAPID).

## Testit

| Mitä | Missä | Tulos |
| --- | --- | --- |
| Pelisäännöt, kaverit, tilastot | `src/lib/__tests__/social-games-stats.test.ts` | läpi |
| Kahden käyttäjän kulut storessa (luo peli, toinen liittyy, yksityinen peli ja kutsut, kaveripyyntö, viesti, kutsu peliin, tilastot pelin jälkeen, yksityisyys, yritysmoderointi) | `src/store/__tests__/social-flows.test.ts` | läpi |
| Selaimessa useana käyttäjänä (mobiili ja työpöytä) | `e2e/social.spec.ts` | läpi |
| Tietokannan RLS ja palvelinfunktiot | `supabase/tests/social_games.test.sql` | 56/56 läpi |

Ajo: `npm test`, `npm run test:e2e`, `bash supabase/tests/run-local.sh`, `npm run lint` ja `npm run typecheck`.

## Tiedostot

**Uudet:**

* `src/lib/games.ts`, `src/lib/social.ts`
* `src/components/games/VenueGames.tsx`
* `src/components/social/*`, `src/components/stats/Charts.tsx`
* `src/pages/social/*` (Kaverit, Viestit, Profiili, Statistiikka), `src/pages/business/BusinessGames.tsx`
* `src/i18n/social.ts` (fi/sv/en)
* `supabase/migrations/20261209100000_social_games_stats.sql`, `supabase/tests/*`
* `e2e/social.spec.ts`, yksikkötestit

**Muutetut:**

* `useStore.ts` (monikäyttäjädemo, säännöt) ja tyypit
* demodata (pelihistoria, kaverisuhteet ja kutsut)
* `CreateGamePage`, `GameDetailPage`, `GamesPage`, `VenueDetailPage`, `ProfilePage`, `SettingsPage`, `LoginPage`, `BusinessPage` ja `AppShell`
* `lib/stats.ts`
* `Sheet` (saavutettava nimi ruudunlukijoille)
