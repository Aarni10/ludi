import { useState } from 'react'
import { cn } from '@/lib/utils'

/**
 * Small, dependency-free charts following the LUDI dataviz rules: one hue for magnitude, thin marks
 * (<= 24px, 4px rounded data end, square baseline), hairline baseline, selective labels, a hover/focus
 * tooltip on every mark and a table view for every value.
 */
export interface ColumnDatum { key: string; label: string; value: number; tooltip: string; /** Localised value text (defaults to the raw number). */ display?: string }

export function ColumnChart({ data, title, tableLabel, valueLabel, height = 140 }: { data: ColumnDatum[]; title: string; tableLabel: string; valueLabel: string; height?: number }) {
  const [hover, setHover] = useState<number | null>(null)
  const [table, setTable] = useState(false)
  const max = Math.max(...data.map((d) => d.value), 0)
  const peak = data.findIndex((d) => d.value === max && max > 0)
  return (
    <figure className="ludi-viz" aria-label={title}>
      <div className="relative" style={{ height: height + 36 }}>
        <div className="absolute inset-x-0 flex items-end gap-1" style={{ top: 18, height }} role="list">
          {data.map((d, i) => {
            const h = max ? Math.max(d.value ? 3 : 0, (d.value / max) * height) : 0
            return (
              <div key={d.key} role="listitem" tabIndex={0} aria-label={d.tooltip}
                onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)} onFocus={() => setHover(i)} onBlur={() => setHover(null)}
                className="relative flex h-full flex-1 cursor-default items-end justify-center outline-none focus-visible:ring-2 focus-visible:ring-primary">
                {i === peak && <span className="absolute text-[11px] font-semibold text-ink" style={{ bottom: h + 3 }}>{d.display ?? d.value}</span>}
                <span className={cn('block w-full max-w-6 rounded-t transition', hover === i && 'brightness-110')} style={{ height: h, background: 'var(--viz-bar)' }} />
              </div>
            )
          })}
        </div>
        <div className="absolute inset-x-0 border-t" style={{ top: 18 + height, borderColor: 'var(--viz-axis)' }} aria-hidden />
        <div className="absolute inset-x-0 flex gap-1" style={{ top: 22 + height }} aria-hidden>
          {data.map((d) => <span key={d.key} className="flex-1 truncate text-center text-[10px] text-muted">{d.label}</span>)}
        </div>
        {hover !== null && (
          <div role="tooltip" className="pointer-events-none absolute z-10 -translate-x-1/2 whitespace-nowrap rounded-xl bg-btn px-2.5 py-1.5 text-xs text-btn-fg shadow-lg"
            style={{ left: `${((hover + 0.5) / data.length) * 100}%`, top: 0 }}>
            <b className="text-sm">{data[hover].display ?? data[hover].value}</b> <span className="opacity-80">{valueLabel} · {data[hover].label}</span>
          </div>
        )}
      </div>
      <button type="button" onClick={() => setTable(!table)} className="mt-1 text-[11px] font-semibold text-link">{tableLabel}</button>
      {table && (
        <table className="mt-2 w-full text-xs">
          <tbody>{data.map((d) => <tr key={d.key} className="border-b border-line"><td className="py-1">{d.tooltip.split(':')[0]}</td><td className="py-1 text-right tabular-nums">{d.display ?? d.value}</td></tr>)}</tbody>
        </table>
      )}
    </figure>
  )
}

/** Ranked horizontal bars, one hue. Rows are buttons when `onSelect` is given. */
export function BarList({ rows, selected, onSelect }: { rows: { key: string; label: string; value: number; display: string; tooltip: string }[]; selected?: string; onSelect?: (key: string) => void }) {
  const max = Math.max(...rows.map((r) => r.value), 1)
  return (
    <div className="ludi-viz space-y-1.5">
      {rows.map((r) => (
        <button key={r.key} type="button" onClick={() => onSelect?.(r.key)} aria-pressed={selected === r.key} title={r.tooltip}
          className={cn('grid w-full grid-cols-[minmax(84px,34%)_1fr] items-center gap-3 rounded-xl px-2 py-1.5 text-left text-sm transition', selected === r.key ? 'bg-primary/15' : 'hover:bg-ink/5')}>
          <span className="truncate font-medium">{r.label}</span>
          <span className="flex items-center gap-2">
            <span className="block h-4 max-w-full rounded-r" style={{ width: `${Math.max(2, (r.value / max) * 82)}%`, background: 'var(--viz-bar)' }} />
            <span className="shrink-0 text-xs font-semibold tabular-nums">{r.display}</span>
          </span>
        </button>
      ))}
    </div>
  )
}

const SLOTS = ['--viz-1', '--viz-2', '--viz-3', '--viz-4', '--viz-5', '--viz-6']

/** One whole split into at most six parts (the tail folds into "other"); share printed where it fits. */
export function SegmentedBar({ parts, otherLabel }: { parts: { key: string; label: string; value: number }[]; otherLabel: string }) {
  const total = parts.reduce((s, p) => s + p.value, 0)
  if (!total) return null
  const head = parts.slice(0, parts.length > 6 ? 5 : 6)
  const tail = parts.slice(head.length)
  const shown = tail.length ? [...head, { key: 'other', label: otherLabel, value: tail.reduce((s, p) => s + p.value, 0) }] : head
  const color = (i: number, key: string) => (key === 'other' ? 'var(--viz-other)' : `var(${SLOTS[i]})`)
  return (
    <div className="ludi-viz">
      <div className="flex h-7 w-full gap-0.5" role="img" aria-label={shown.map((p) => `${p.label} ${Math.round((p.value / total) * 100)} %`).join(', ')}>
        {shown.map((p, i) => {
          const pct = Math.round((p.value / total) * 100)
          return (
            <span key={p.key} title={`${p.label}: ${p.value} (${pct} %)`} className="flex items-center overflow-hidden rounded px-1.5 text-[11px] font-semibold"
              style={{ width: `${(p.value / total) * 100}%`, background: color(i, p.key), color: SLOTS[i] === '--viz-4' ? '#0b0b0b' : '#ffffff' }}>
              {pct >= 12 ? `${pct} %` : ''}
            </span>
          )
        })}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs">
        {shown.map((p, i) => <li key={p.key} className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: color(i, p.key) }} />{p.label}</li>)}
      </ul>
    </div>
  )
}
