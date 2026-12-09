/**
 * Generates supabase/seed.sql from src/data/facilities.ts (real LIPAS facilities only).
 * Run: npx tsx scripts/generate-seed.ts   (or via `npm run seed:sql`)
 */
import { writeFileSync } from 'node:fs'
import { realFacilities } from '../src/data/facilities'

const q = (v: string | null) => (v == null ? 'null' : `'${v.replace(/'/g, "''")}'`)
const lines = ['-- Generated from src/data/facilities.ts – real Pirkanmaa facilities from LIPAS. Do not edit by hand.', 'begin;']
for (const f of realFacilities) {
  lines.push(`insert into facilities (lipas_id, name, facility_type, ownership, owner_category, address, postal_code, city, lat, lng, website, phone, indoor, is_demo, source_name, source_url, source_retrieved, booking_mode)
  values (${q(f.source.recordId ?? null)}, ${q(f.name)}, ${q(f.type)}, '${f.ownership}', ${q(f.ownerCategory)}, ${q(f.address)}, ${q(f.postalCode)}, ${q(f.city)}, ${f.lat}, ${f.lng}, ${q(f.website)}, ${q(f.phone)}, ${f.indoor}, false, 'LIPAS', ${q(f.source.url)}, '${f.source.retrieved}', '${f.booking}')
  on conflict (lipas_id) do update set name = excluded.name, address = excluded.address, lat = excluded.lat, lng = excluded.lng, website = excluded.website, phone = excluded.phone;`)
  for (const s of f.sports) lines.push(`insert into facility_sports (facility_id, sport_id) select id, '${s}' from facilities where lipas_id = ${q(f.source.recordId ?? null)} on conflict do nothing;`)
}
lines.push('commit;')
writeFileSync(new URL('../supabase/seed.sql', import.meta.url), lines.join('\n') + '\n')
console.log(`Wrote ${realFacilities.length} facilities to supabase/seed.sql`)
