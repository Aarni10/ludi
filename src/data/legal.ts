export const LEGAL_DOCS = ['terms', 'privacy', 'cookies', 'community', 'cancellation', 'payment', 'coach', 'business', 'club'] as const
export type LegalDoc = (typeof LEGAL_DOCS)[number]

export const LEGAL_CONTENT: Record<LegalDoc, string[]> = {
  terms: [
    'These draft Terms govern use of the LUDI platform ("LUDI"). By creating an account you agree to them.',
    'LUDI helps users discover sports facilities, book services offered by approved providers, join games and connect with coaches and clubs.',
    'Bookings made on a provider\'s own external website are contracts between you and that provider. LUDI does not confirm or guarantee external bookings.',
    'Users must be at least 13 years old. Users under 18 have additional privacy protections and may need guardian consent for paid services.',
    'Facility information comes from official registers such as LIPAS. Unverified information may be incomplete.',
    'Provider (business, coach, club) accounts require approval and are subject to separate agreements.',
  ],
  privacy: [
    'Controller: [company name and business ID to be added]. Contact: [privacy email to be added].',
    'We process account data (name, email, year of birth), activity data (bookings, games, messages), and, with your permission, location data.',
    'Legal bases: contract (providing the service), consent (location, marketing), legitimate interest (security, fraud prevention), legal obligation (accounting).',
    'Profiles are private by default. Sensitive data is never public by default. CVs and certificates are stored in private storage visible only to reviewers.',
    'You can export your data and delete your account in Settings. Consent records are kept as required by law.',
    'Data processors (planned): Supabase (database, auth, storage. EU region), payment provider (e.g. Stripe), email provider.',
    'Third-party content loaded by the app: map tiles from OpenFreeMap (served via Cloudflare) and weather from Open-Meteo. Your browser sends these services its IP address and the map area or coordinates requested; no LUDI account data is sent.',
  ],
  cookies: [
    'LUDI uses browser localStorage only to remember your settings and data. No tracking cookies are used.',
    'Production: strictly necessary cookies for authentication; analytics only with consent.',
  ],
  community: [
    'Be respectful. No harassment, hate speech, discrimination or threats.',
    'No fake reviews. Reviews are only possible after a completed booking or game.',
    'Sponsored content is always labelled. Report problems with the Report button; moderators review reports.',
    'Protect minors: adults may not contact users under 18 who are not their friends.',
  ],
  cancellation: [
    'Default policy (configurable by LUDI and providers): free cancellation up to 24 hours before start, 50 % refund after that, no refund after start.',
    'Provider-specific conditions are shown before you confirm a booking and take precedence.',
    'External bookings follow the provider\'s own policy.',
  ],
  payment: [
    'Prices are in euros and include VAT where applicable. The base price, LUDI service fee, discount and total are always shown before confirmation.',
    'LUDI never stores card numbers. Production payments will be handled by a PCI-DSS compliant provider (e.g. Stripe Connect).',
    'Demo mode uses simulated payments only. No money is charged.',
  ],
  coach: [
    'Coaches apply with qualifications, CV and a pitch. Public profiles are activated only after approval.',
    'Coaches are responsible for their qualifications, insurance and taxes. LUDI may suspend approval if information is incorrect.',
    'Gym affiliations require approval by the gym. Affiliated and independent coaches are labelled clearly.',
  ],
  business: [
    'Businesses apply with company information and are approved before listing services.',
    'Commission and fees are agreed in writing and shown transparently. LUDI never increases business prices or resells bookings without explicit agreement.',
    'Businesses manage their own availability, prices and cancellation conditions.',
  ],
  club: [
    'Registered sports clubs may apply for a club profile. Approval is required before publishing activities.',
    'Clubs are responsible for their events, participant communications and any youth protection requirements.',
  ],
}

export const LEGAL_CONTENT_FI: Record<LegalDoc, string[]> = {
  terms: [
    'Nämä käyttöehdot koskevat LUDI-palvelun ("LUDI") käyttöä. Luomalla tilin hyväksyt ne.',
    'LUDIssa voit etsiä liikuntapaikkoja, varata hyväksyttyjen palveluntarjoajien palveluja, liittyä peleihin ja löytää valmentajia ja seuroja.',
    'Palveluntarjoajan omalla sivustolla tehty varaus on sopimus sinun ja palveluntarjoajan välillä. LUDI ei vahvista eikä takaa ulkoisia varauksia.',
    'Käyttäjän on oltava vähintään 13-vuotias. Alle 18-vuotiaiden tietoja suojataan lisäksi, ja maksullisiin palveluihin voidaan tarvita huoltajan suostumus.',
    'Liikuntapaikkojen tiedot tulevat virallisista rekistereistä, kuten LIPASista. Tarkistamattomat tiedot voivat olla puutteellisia.',
    'Palveluntarjoajien (yritys, valmentaja, seura) tilit hyväksytään erikseen, ja niihin sovelletaan omia sopimuksia.',
  ],
  privacy: [
    'Rekisterinpitäjä: [yrityksen nimi ja Y-tunnus lisätään]. Yhteystieto: [tietosuojasähköposti lisätään].',
    'Käsittelemme tilitietoja (nimi, sähköposti, syntymävuosi), käyttötietoja (varaukset, pelit, viestit) ja luvallasi sijaintitietoja.',
    'Käsittelyperusteet: sopimus (palvelun tarjoaminen), suostumus (sijainti, markkinointi), oikeutettu etu (turvallisuus, väärinkäytösten estäminen) ja lakisääteinen velvoite (kirjanpito).',
    'Profiilit ovat oletuksena yksityisiä. Arkaluonteiset tiedot eivät ole koskaan oletuksena julkisia. CV:t ja todistukset näkyvät vain käsittelijöille.',
    'Voit viedä tietosi ja poistaa tilisi asetuksista. Suostumuksista pidetään kirjaa lain edellyttämällä tavalla.',
    'Henkilötietojen käsittelijät (suunniteltu): Supabase (tietokanta, tunnistautuminen, tallennus, EU-alue), maksupalvelu (esim. Stripe) ja sähköpostipalvelu.',
    'Sovellus lataa karttatiiliä OpenFreeMapista (Cloudflaren kautta) ja säätietoja Open-Meteosta. Selaimesi lähettää näille palveluille IP-osoitteensa ja pyydetyn kartta-alueen tai koordinaatit. LUDI-tilin tietoja ei lähetetä.',
  ],
  cookies: [
    'LUDI käyttää selaimen localStoragea vain asetustesi ja tietojesi muistamiseen. Seurantaevästeitä ei käytetä.',
    'Tuotannossa käytetään välttämättömiä evästeitä kirjautumiseen. Analytiikkaa vain suostumuksella.',
  ],
  community: [
    'Käyttäydy asiallisesti. Häirintä, vihapuhe, syrjintä ja uhkailu ovat kiellettyjä.',
    'Ei valearvosteluja. Arvostelun voi jättää vain toteutuneesta varauksesta tai pelistä.',
    'Sponsoroitu sisältö merkitään aina. Ilmoita ongelmista Ilmianna-painikkeella, moderaattorit käsittelevät ilmoitukset.',
    'Alaikäisten suojelu: aikuinen ei voi ottaa yhteyttä alle 18-vuotiaaseen, joka ei ole hänen kaverinsa.',
  ],
  cancellation: [
    'Oletusehdot (LUDI ja palveluntarjoajat voivat muuttaa): maksuton peruutus 24 tuntia ennen alkua, sen jälkeen 50 % hyvitys, alkamisen jälkeen ei hyvitystä.',
    'Palveluntarjoajan omat ehdot näytetään ennen varauksen vahvistamista ja ne ovat etusijalla.',
    'Ulkoisiin varauksiin sovelletaan palveluntarjoajan omia ehtoja.',
  ],
  payment: [
    'Hinnat ovat euroja ja sisältävät arvonlisäveron, jos sitä sovelletaan. Perushinta, LUDIn palvelumaksu, alennus ja kokonaishinta näytetään aina ennen vahvistusta.',
    'LUDI ei tallenna korttinumeroita. Tuotannossa maksut käsittelee PCI-DSS-yhteensopiva palvelu (esim. Stripe Connect).',
    'Demossa maksut ovat simuloituja. Rahaa ei veloiteta.',
  ],
  coach: [
    'Valmentajat hakevat pätevyyksillä, CV:llä ja esittelyllä. Julkinen profiili aktivoituu vasta hyväksynnän jälkeen.',
    'Valmentaja vastaa pätevyyksistään, vakuutuksistaan ja veroistaan. LUDI voi jäädyttää hyväksynnän, jos tiedot ovat virheellisiä.',
    'Kuntosaliyhteys vaatii salin hyväksynnän. Salin valmentajat ja itsenäiset valmentajat erotetaan selvästi.',
  ],
  business: [
    'Yritykset hakevat yritystiedoilla ja hyväksytään ennen palvelujen julkaisemista.',
    'Provisiot ja maksut sovitaan kirjallisesti ja näytetään avoimesti. LUDI ei korota yrityksen hintoja eikä myy varauksia edelleen ilman nimenomaista sopimusta.',
    'Yritys hallinnoi itse saatavuuttaan, hintojaan ja peruutusehtojaan.',
  ],
  club: [
    'Rekisteröity urheiluseura voi hakea seuraprofiilia. Toiminnan julkaiseminen vaatii hyväksynnän.',
    'Seura vastaa tapahtumistaan, viestinnästä osallistujille ja nuorten suojelua koskevista vaatimuksista.',
  ],
}
