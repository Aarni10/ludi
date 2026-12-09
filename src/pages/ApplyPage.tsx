import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Building2, Dumbbell, FileUp, Lock, Users, X } from 'lucide-react'
import { PageHeader, Card, Field, Input, Textarea, Button, Badge } from '@/components/ui'
import { useI18n, toast } from '@/hooks'
import { useStore } from '@/store/useStore'
import { isEmail } from '@/lib/validation'
import type { ApplicationKind, UploadedDoc } from '@/types'
import { APPLY_LABELS } from '@/i18n/applyLabels'

interface FieldDef { key: string; label: string; required?: boolean; multiline?: boolean; type?: string }

const FIELDS: Record<ApplicationKind, FieldDef[]> = {
  coach: [
    { key: 'name', label: 'Name', required: true }, { key: 'email', label: 'Email', required: true, type: 'email' }, { key: 'phone', label: 'Phone' },
    { key: 'intro', label: 'Introduction', required: true, multiline: true }, { key: 'pitch', label: 'Marketing pitch', required: true, multiline: true },
    { key: 'sports', label: 'Sports', required: true }, { key: 'specialisations', label: 'Specialisations' }, { key: 'qualifications', label: 'Qualifications & certificates', multiline: true, required: true },
    { key: 'experience', label: 'Experience', required: true }, { key: 'languages', label: 'Languages' }, { key: 'area', label: 'Location & service area', required: true },
    { key: 'price', label: 'Prices & services', required: true }, { key: 'availability', label: 'Availability' }, { key: 'links', label: 'Professional links' },
  ],
  business: [
    { key: 'businessName', label: 'Business name', required: true }, { key: 'businessId', label: 'Business ID (Y-tunnus)', required: true }, { key: 'email', label: 'Email', required: true, type: 'email' },
    { key: 'phone', label: 'Phone' }, { key: 'description', label: 'Description', required: true, multiline: true }, { key: 'addresses', label: 'Addresses & locations', required: true, multiline: true },
    { key: 'sports', label: 'Sports & services', required: true }, { key: 'openingHours', label: 'Opening hours', multiline: true }, { key: 'prices', label: 'Prices', multiline: true },
    { key: 'equipment', label: 'Equipment & capacity' }, { key: 'conditions', label: 'Booking conditions', multiline: true }, { key: 'website', label: 'Official website' },
    { key: 'bookingSystem', label: 'Booking system in use' }, { key: 'pitch', label: 'Marketing & partnership pitch', required: true, multiline: true },
  ],
  club: [
    { key: 'clubName', label: 'Club name', required: true }, { key: 'registration', label: 'Association register number' }, { key: 'email', label: 'Email', required: true, type: 'email' },
    { key: 'description', label: 'Description', required: true, multiline: true }, { key: 'sports', label: 'Sports', required: true }, { key: 'locations', label: 'Locations' },
    { key: 'website', label: 'Website' }, { key: 'contact', label: 'Contact people', required: true }, { key: 'coaches', label: 'Coaches' },
    { key: 'background', label: 'Background', multiline: true }, { key: 'pitch', label: 'Marketing pitch', required: true, multiline: true },
  ],
}

const DOCS: Record<ApplicationKind, { kind: UploadedDoc['kind']; labelKey: 'apply.cv' | 'apply.certs' | 'apply.photos' | 'apply.logo'; accept: string }[]> = {
  coach: [{ kind: 'photo', labelKey: 'apply.photos', accept: 'image/*' }, { kind: 'cv', labelKey: 'apply.cv', accept: 'application/pdf' }, { kind: 'certificate', labelKey: 'apply.certs', accept: 'application/pdf,image/*' }],
  business: [{ kind: 'logo', labelKey: 'apply.logo', accept: 'image/*' }, { kind: 'photo', labelKey: 'apply.photos', accept: 'image/*' }],
  club: [{ kind: 'logo', labelKey: 'apply.logo', accept: 'image/*' }, { kind: 'document', labelKey: 'apply.certs', accept: 'application/pdf,image/*' }],
}

const MAX_FILE = 10 * 1024 * 1024

function ApplyForm({ kind }: { kind: ApplicationKind }) {
  const { t, lang } = useI18n()
  const nav = useNavigate()
  const [params] = useSearchParams()
  const s = useStore()
  const existing = s.applications.find((a) => a.id === params.get('id'))
  const [data, setData] = useState<Record<string, string>>(existing?.data ?? { name: s.profile.name, email: s.profile.email })
  const [docs, setDocs] = useState<UploadedDoc[]>(existing?.docs ?? [])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [draftId, setDraftId] = useState(existing?.id)

  const validate = () => {
    const e: Record<string, string> = {}
    for (const f of FIELDS[kind]) {
      const v = (data[f.key] ?? '').trim()
      if (f.required && !v) e[f.key] = t('common.required')
      if (f.type === 'email' && v && !isEmail(v)) e[f.key] = t('auth.invalid')
    }
    if (kind === 'coach' && !docs.some((d) => d.kind === 'cv')) e.cv = t('common.required')
    setErrors(e)
    return !Object.keys(e).length
  }
  const onFile = (k: UploadedDoc['kind'], list: FileList | null) => {
    if (!list) return
    const add: UploadedDoc[] = []
    for (const f of Array.from(list)) {
      if (f.size > MAX_FILE) { toast(`${f.name}: > 10 MB`); continue }
      if (k === 'cv' && f.type !== 'application/pdf') { toast(`${f.name}: PDF`); continue }
      // Only metadata is kept in demo mode. In production the file goes to a PRIVATE Supabase
      // Storage bucket and is only readable by the applicant and reviewers (signed URLs).
      add.push({ name: f.name, size: f.size, kind: k, storage: 'private' })
    }
    setDocs((d) => [...d, ...add])
  }
  const save = (submit: boolean) => {
    if (!s.sessionUserId) s.login()
    if (submit && !validate()) { toast(t('auth.invalid')); return }
    const app = s.saveApplication(kind, data, docs, submit, draftId)
    setDraftId(app.id)
    if (submit) { s.recordConsent(`${kind}-agreement`, true); toast(t('apply.submitted')); nav('/profile/applications') }
    else toast(t('apply.saveDraft'))
  }
  const legal = kind === 'coach' ? 'coach' : kind === 'business' ? 'business' : 'club'

  return (
    <div>
      <PageHeader title={t(`apply.${kind}`)} subtitle={t('apply.subtitle')} />
      {existing?.status === 'info_requested' && <Card className="mb-3 border-amber-400 bg-amber-400/10 p-3 text-sm">{existing.history.at(-1)?.note}</Card>}
      <Card className="space-y-4 p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          {FIELDS[kind].map((f) => (
            <div key={f.key} className={f.multiline ? 'sm:col-span-2' : ''}>
              <Field label={`${APPLY_LABELS[lang][f.key] ?? f.label}${f.required ? ' *' : ''}`} htmlFor={`ap-${f.key}`} error={errors[f.key]}>
                {f.multiline
                  ? <Textarea id={`ap-${f.key}`} value={data[f.key] ?? ''} onChange={(e) => setData({ ...data, [f.key]: e.target.value })} aria-invalid={!!errors[f.key]} maxLength={3000} />
                  : <Input id={`ap-${f.key}`} type={f.type ?? 'text'} value={data[f.key] ?? ''} onChange={(e) => setData({ ...data, [f.key]: e.target.value })} aria-invalid={!!errors[f.key]} maxLength={300} />}
              </Field>
            </div>
          ))}
        </div>
        <div className="space-y-2">
          <p className="flex items-center gap-2 text-xs text-muted"><Lock className="h-3.5 w-3.5" />{t('apply.docsNote')}</p>
          <div className="grid gap-2 sm:grid-cols-3">
            {DOCS[kind].map((d) => (
              <label key={d.kind} className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-dashed border-line p-4 text-center text-xs hover:border-primary">
                <FileUp className="h-5 w-5 text-muted" />
                <span className="font-semibold">{t(d.labelKey)}{d.kind === 'cv' && kind === 'coach' ? ' *' : ''}</span>
                <span className="text-muted">{t('apply.upload')}</span>
                <input type="file" accept={d.accept} multiple={d.kind !== 'cv'} className="sr-only" onChange={(e) => onFile(d.kind, e.target.files)} />
              </label>
            ))}
          </div>
          {errors.cv && <p className="text-xs text-red-600">{t('apply.cv')}: {errors.cv}</p>}
          <div className="flex flex-wrap gap-1">{docs.map((d, i) => <Badge key={i} tone="neutral"><Lock className="h-3 w-3" />{d.name} ({Math.round(d.size / 1024)} kB)<button onClick={() => setDocs(docs.filter((_, j) => j !== i))} aria-label={t('common.remove')}><X className="h-3 w-3" /></button></Badge>)}</div>
        </div>
        <p className="text-xs text-muted"><Link to={`/legal/${legal}`} className="text-link">{t(`legal.${legal}`)}</Link> · {t('legal.draft')}</p>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => save(false)}>{t('apply.saveDraft')}</Button>
          <Button className="flex-1" onClick={() => save(true)}>{t('common.submit')}</Button>
        </div>
      </Card>
    </div>
  )
}

export default function ApplyPage() {
  const { kind } = useParams()
  const { t } = useI18n()
  if (kind === 'coach' || kind === 'business' || kind === 'club') return <ApplyForm key={kind} kind={kind} />
  const items = [
    { k: 'business', Icon: Building2, label: t('apply.business') },
    { k: 'coach', Icon: Dumbbell, label: t('apply.coach') },
    { k: 'club', Icon: Users, label: t('apply.club') },
  ]
  return (
    <div>
      <PageHeader title={t('apply.title')} subtitle={t('apply.subtitle')} />
      <div className="grid gap-3 sm:grid-cols-3">
        {items.map(({ k, Icon, label }) => (
          <Link key={k} to={`/apply/${k}`}>
            <Card className="h-full p-5 transition hover:border-primary hover:shadow-md">
              <Icon className="h-8 w-8 text-link" /><p className="mt-3 font-semibold">{label}</p>
            </Card>
          </Link>
        ))}
      </div>
      <p className="mt-4 text-sm"><Link to="/profile/applications" className="text-link">{t('profile.applications')} →</Link></p>
    </div>
  )
}
