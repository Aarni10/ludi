import type { Lang } from '@/types'

/** Labels for provider application form fields. */
export const APPLY_LABELS: Record<Lang, Record<string, string>> = {
  en: {
    name: 'Name', email: 'Email', phone: 'Phone', intro: 'Introduction', pitch: 'Marketing pitch', sports: 'Sports', specialisations: 'Specialisations',
    qualifications: 'Qualifications & certificates', experience: 'Experience', languages: 'Languages', area: 'Location & service area', price: 'Prices & services',
    availability: 'Availability', links: 'Professional links', businessName: 'Business name', businessId: 'Business ID (Y-tunnus)', description: 'Description',
    addresses: 'Addresses & locations', openingHours: 'Opening hours', prices: 'Prices', equipment: 'Equipment & capacity', conditions: 'Booking conditions',
    website: 'Official website', bookingSystem: 'Booking system in use', clubName: 'Club name', registration: 'Association register number', locations: 'Locations',
    contact: 'Contact people', coaches: 'Coaches', background: 'Background',
  },
  fi: {
    name: 'Nimi', email: 'Sähköposti', phone: 'Puhelin', intro: 'Esittely', pitch: 'Markkinointiteksti', sports: 'Lajit', specialisations: 'Erikoisalat',
    qualifications: 'Pätevyydet ja todistukset', experience: 'Kokemus', languages: 'Kielet', area: 'Sijainti ja toiminta-alue', price: 'Hinnat ja palvelut',
    availability: 'Saatavuus', links: 'Ammatilliset linkit', businessName: 'Yrityksen nimi', businessId: 'Y-tunnus', description: 'Kuvaus',
    addresses: 'Osoitteet ja toimipaikat', openingHours: 'Aukioloajat', prices: 'Hinnat', equipment: 'Varusteet ja kapasiteetti', conditions: 'Varausehdot',
    website: 'Virallinen verkkosivu', bookingSystem: 'Käytössä oleva varausjärjestelmä', clubName: 'Seuran nimi', registration: 'Yhdistysrekisterinumero', locations: 'Toimipaikat',
    contact: 'Yhteyshenkilöt', coaches: 'Valmentajat', background: 'Taustatiedot',
  },
  sv: {
    name: 'Namn', email: 'E-post', phone: 'Telefon', intro: 'Presentation', pitch: 'Marknadsföringstext', sports: 'Sporter', specialisations: 'Specialområden',
    qualifications: 'Behörigheter och intyg', experience: 'Erfarenhet', languages: 'Språk', area: 'Plats och verksamhetsområde', price: 'Priser och tjänster',
    availability: 'Tillgänglighet', links: 'Professionella länkar', businessName: 'Företagets namn', businessId: 'FO-nummer (Y-tunnus)', description: 'Beskrivning',
    addresses: 'Adresser och platser', openingHours: 'Öppettider', prices: 'Priser', equipment: 'Utrustning och kapacitet', conditions: 'Bokningsvillkor',
    website: 'Officiell webbplats', bookingSystem: 'Bokningssystem som används', clubName: 'Föreningens namn', registration: 'Föreningsregisternummer', locations: 'Platser',
    contact: 'Kontaktpersoner', coaches: 'Tränare', background: 'Bakgrund',
  },
}
