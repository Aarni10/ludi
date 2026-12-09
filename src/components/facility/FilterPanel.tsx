import { Info } from 'lucide-react'
import { Chip, Sheet, Button, Select, Field } from '@/components/ui'
import { useI18n } from '@/hooks'
import { useFilters } from '@/store/filters'
import { SPORTS } from '@/data/sports'
import { allFacilities } from '@/data'
import type { FacilityType } from '@/types'

const TYPES: FacilityType[] = ['swimming_hall', 'outdoor_pool', 'ice_rink', 'padel_hall', 'tennis', 'racket_centre', 'sports_hall', 'football_hall', 'multi_arena', 'climbing', 'stadium', 'athletics_field', 'gym', 'beach_hall', 'ball_field', 'court', 'outdoor_rink', 'outdoor_gym', 'beach', 'trail']
const CITIES = [...new Set(allFacilities.filter((f) => !f.isDemo).map((f) => f.city))].sort()

export function FilterPanel({ open, onClose, count }: { open: boolean; onClose: () => void; count: number }) {
  const { t } = useI18n()
  const { filters: f, set, reset } = useFilters()
  const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v])
  return (
    <Sheet open={open} onClose={onClose} title={t('common.filters')} wide>
      <div className="space-y-5">
        <section>
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">{t('common.sport')}</h3>
          <div className="flex flex-wrap gap-2">
            {SPORTS.map((s) => <Chip key={s.id} active={f.sports.includes(s.id)} onClick={() => set({ sports: toggle(f.sports, s.id) })}>{t(`sport.${s.id}` as never)}</Chip>)}
          </div>
        </section>
        <div className="grid gap-4 sm:grid-cols-3">
          <section>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">{t('filter.ownership')}</h3>
            <div className="flex flex-wrap gap-2">
              {(['all', 'public', 'private'] as const).map((v) => <Chip key={v} active={f.ownership === v} onClick={() => set({ ownership: v })}>{t(v === 'all' ? 'common.all' : `common.${v}`)}</Chip>)}
            </div>
          </section>
          <section>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">{t('common.indoor')} / {t('common.outdoor')}</h3>
            <div className="flex flex-wrap gap-2">
              {(['all', 'indoor', 'outdoor'] as const).map((v) => <Chip key={v} active={f.setting === v} onClick={() => set({ setting: v })}>{t(v === 'all' ? 'common.all' : `common.${v}`)}</Chip>)}
            </div>
          </section>
          <section>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">{t('common.free')} / {t('common.paid')}</h3>
            <div className="flex flex-wrap gap-2">
              {(['all', 'free', 'paid'] as const).map((v) => <Chip key={v} active={f.cost === v} onClick={() => set({ cost: v })}>{t(v === 'all' ? 'common.all' : `common.${v}`)}</Chip>)}
            </div>
          </section>
        </div>
        <section>
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">{t('filter.type')}</h3>
          <div className="flex flex-wrap gap-2">
            {TYPES.map((v) => <Chip key={v} active={f.types.includes(v)} onClick={() => set({ types: toggle(f.types, v) })}>{t(`type.${v}` as never)}</Chip>)}
          </div>
        </section>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label={t('common.city')} htmlFor="f-city">
            <Select id="f-city" value={f.city} onChange={(e) => set({ city: e.target.value })}>
              <option value="">{t('common.all')}</option>
              {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
          </Field>
          <Field label={`${t('filter.maxDistance')}${f.maxDistanceKm != null ? `: ${f.maxDistanceKm} km` : ''}`} htmlFor="f-dist">
            <input id="f-dist" type="range" min={1} max={60} value={f.maxDistanceKm ?? 60} onChange={(e) => set({ maxDistanceKm: Number(e.target.value) >= 60 ? null : Number(e.target.value) })} className="w-full accent-[var(--c-primary)]" />
          </Field>
          <Field label={`${t('filter.maxPrice')}${f.maxPrice != null ? `: ${f.maxPrice} €/h` : ''}`} htmlFor="f-price">
            <input id="f-price" type="range" min={5} max={100} step={5} value={f.maxPrice ?? 100} onChange={(e) => set({ maxPrice: Number(e.target.value) >= 100 ? null : Number(e.target.value) })} className="w-full accent-[var(--c-primary)]" />
          </Field>
        </div>
        <section className="flex flex-wrap gap-2">
          <Chip active={f.openNow} onClick={() => set({ openNow: !f.openNow })}>{t('filter.openNow')}</Chip>
          <Chip active={f.hasSlots} onClick={() => set({ hasSlots: !f.hasSlots })}>{t('filter.availability')}</Chip>
          <Chip active={f.epassi} onClick={() => set({ epassi: !f.epassi })}>{t('filter.epassi')}</Chip>
          <Chip active={f.accessible} onClick={() => set({ accessible: !f.accessible })}>{t('filter.accessibility')}</Chip>
        </section>
        {(f.epassi || f.openNow || f.accessible || f.cost !== 'all' || f.maxPrice != null) && (
          <div className="flex gap-2 rounded-xl bg-amber-400/15 p-3 text-xs text-amber-900 dark:text-amber-200">
            <Info className="h-4 w-4 shrink-0" />
            <div className="space-y-1">
              {f.epassi && <p>{t('filter.epassiNote')}</p>}
              {f.openNow && <p>{t('filter.openNote')}</p>}
              {f.accessible && <p>{t('filter.accessNote')}</p>}
              {(f.cost !== 'all' || f.maxPrice != null) && <p>{t('venue.notVerified')} ({t('venue.prices')})</p>}
            </div>
          </div>
        )}
        <div className="flex gap-2 pt-2">
          <Button variant="outline" onClick={reset}>{t('common.clear')}</Button>
          <Button className="flex-1" onClick={onClose}>{t('map.results', { n: count })}</Button>
        </div>
      </div>
    </Sheet>
  )
}
