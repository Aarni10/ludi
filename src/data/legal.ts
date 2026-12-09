/**
 * DRAFT legal documents for the demo. NOT legally reviewed – must be reviewed by a Finnish
 * lawyer before launch. Content is in English; Finnish and Swedish versions are pending.
 */
export const LEGAL_DOCS = ['terms', 'privacy', 'cookies', 'community', 'cancellation', 'payment', 'coach', 'business', 'club'] as const
export type LegalDoc = (typeof LEGAL_DOCS)[number]

export const LEGAL_CONTENT: Record<LegalDoc, string[]> = {
  terms: [
    'These draft Terms govern use of the LUDI platform ("LUDI"). By creating an account you agree to them.',
    'LUDI helps users discover sports facilities, book services offered by approved providers, join games and connect with coaches and clubs.',
    'Bookings made on a provider\'s own external website are contracts between you and that provider. LUDI does not confirm or guarantee external bookings.',
    'Users must be at least 13 years old. Users under 18 have additional privacy protections and may need guardian consent for paid services.',
    'Facility information marked "Verified" comes from official registers such as LIPAS. Information marked "Awaiting verification" may be incomplete.',
    'Provider (business, coach, club) accounts require approval and are subject to separate agreements.',
  ],
  privacy: [
    'Controller: [company name and business ID to be added]. Contact: [privacy email to be added].',
    'We process account data (name, email, year of birth), activity data (bookings, games, messages), and, with your permission, location data.',
    'Legal bases: contract (providing the service), consent (location, marketing), legitimate interest (security, fraud prevention), legal obligation (accounting).',
    'Profiles are private by default. Sensitive data is never public by default. CVs and certificates are stored in private storage visible only to reviewers.',
    'You can export your data and delete your account in Settings. Consent records are kept as required by law.',
    'Data processors (planned): Supabase (database, auth, storage – EU region), payment provider (e.g. Stripe), email provider.',
    'Third-party content loaded by the app: map tiles from OpenFreeMap (served via Cloudflare) and weather from Open-Meteo. Your browser sends these services its IP address and the map area or coordinates requested; no LUDI account data is sent.',
  ],
  cookies: [
    'In local demo mode LUDI uses browser localStorage only to remember your settings and demo data. No tracking cookies are used.',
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
    'Demo mode uses simulated payments only – no money is charged.',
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
