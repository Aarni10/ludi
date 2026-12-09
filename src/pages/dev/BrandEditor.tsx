import { Button, Card, Field, Input, Select, Badge } from '@/components/ui'
import { Logo } from '@/components/layout/Logo'
import { useI18n } from '@/hooks'
import { useStore } from '@/store/useStore'
import type { BrandTheme } from '@/types'

const KEYS: (keyof BrandTheme)[] = ['primary', 'primaryFg', 'accent', 'accentFg', 'bg', 'surface', 'text', 'muted', 'border', 'button', 'buttonFg', 'link']
const FONTS = ['"Inter", ui-sans-serif, system-ui, sans-serif', '"Space Grotesk", "Inter", ui-sans-serif, system-ui, sans-serif', 'ui-serif, Georgia, serif', 'ui-monospace, SFMono-Regular, monospace', 'system-ui, sans-serif']

function Preview({ theme, name }: { theme: BrandTheme; name: string }) {
  return (
    <div className="rounded-2xl p-4" style={{ background: theme.bg, color: theme.text, border: `1px solid ${theme.border}` }}>
      <div className="rounded-xl p-3" style={{ background: theme.surface, border: `1px solid ${theme.border}` }}>
        <p className="font-display text-lg font-bold">{name}</p>
        <p className="text-xs" style={{ color: theme.muted }}>Preview text · Esikatselu</p>
        <div className="mt-2 flex gap-2">
          <span className="rounded-lg px-3 py-1.5 text-xs font-semibold" style={{ background: theme.primary, color: theme.primaryFg }}>Primary</span>
          <span className="rounded-lg px-3 py-1.5 text-xs font-semibold" style={{ background: theme.accent, color: theme.accentFg }}>Accent</span>
          <span className="rounded-lg px-3 py-1.5 text-xs font-semibold" style={{ background: theme.button, color: theme.buttonFg }}>Button</span>
        </div>
      </div>
    </div>
  )
}

export function BrandEditor() {
  const { t } = useI18n()
  const brand = useStore((s) => s.brand)
  const setBrand = useStore((s) => s.setBrand)
  const reset = useStore((s) => s.resetBrand)
  const setTheme = (which: 'light' | 'dark', k: keyof BrandTheme, v: string) => setBrand({ [which]: { ...brand[which], [k]: v } })
  const onLogo = (file: File | undefined) => {
    if (!file || !file.type.startsWith('image/') || file.size > 500_000) return
    const r = new FileReader()
    r.onload = () => setBrand({ logoDataUrl: String(r.result) })
    r.readAsDataURL(file)
  }
  return (
    <div className="space-y-4">
      <Card className="grid gap-3 p-4 sm:grid-cols-2">
        <Field label="App name" htmlFor="br-name"><Input id="br-name" value={brand.appName} onChange={(e) => setBrand({ appName: e.target.value })} maxLength={30} /></Field>
        <Field label="Logo text" htmlFor="br-logo"><Input id="br-logo" value={brand.logoText} onChange={(e) => setBrand({ logoText: e.target.value })} maxLength={20} /></Field>
        <Field label="Body font" htmlFor="br-fs"><Select id="br-fs" value={brand.fontSans} onChange={(e) => setBrand({ fontSans: e.target.value })}>{FONTS.map((f) => <option key={f} value={f}>{f.split(',')[0]}</option>)}</Select></Field>
        <Field label="Display font" htmlFor="br-fd"><Select id="br-fd" value={brand.fontDisplay} onChange={(e) => setBrand({ fontDisplay: e.target.value })}>{FONTS.map((f) => <option key={f} value={f}>{f.split(',')[0]}</option>)}</Select></Field>
        <Field label="Logo image (≤ 500 kB)" htmlFor="br-img"><Input id="br-img" type="file" accept="image/*" onChange={(e) => onLogo(e.target.files?.[0])} /></Field>
        <div className="flex items-end gap-3"><Logo size={36} />{brand.logoDataUrl && <Button size="sm" variant="ghost" onClick={() => setBrand({ logoDataUrl: null })}>{t('common.remove')}</Button>}</div>
      </Card>
      <div className="grid gap-4 md:grid-cols-2">
        {(['light', 'dark'] as const).map((which) => (
          <Card key={which} className="space-y-3 p-4">
            <Badge>{t(`settings.${which}`)}</Badge>
            <div className="grid grid-cols-2 gap-2">
              {KEYS.map((k) => (
                <label key={k} className="flex items-center gap-2 text-xs">
                  <input type="color" value={brand[which][k]} onChange={(e) => setTheme(which, k, e.target.value)} className="h-8 w-10 cursor-pointer rounded border border-line" />
                  <span>{k}</span>
                </label>
              ))}
            </div>
            <Preview theme={brand[which]} name={brand.appName} />
          </Card>
        ))}
      </div>
      <Button variant="outline" onClick={reset}>{t('common.reset')}</Button>
      <p className="text-xs text-muted">Local demo: brand settings are stored in this browser. In production they are stored in the <code>developer_settings</code> table, writable only by the developer role (RLS).</p>
    </div>
  )
}
