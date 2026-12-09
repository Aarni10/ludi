import { useEffect, useState } from 'react'
import { CloudSun, Wind } from 'lucide-react'
import { fetchWeather, weatherKey, type Weather as W } from '@/lib/weather'
import { useI18n } from '@/hooks'
import { fmtTime } from '@/lib/utils'

export function Weather({ lat, lng }: { lat: number; lng: number }) {
  const { t, lang } = useI18n()
  const [w, setW] = useState<W | null>(null)
  const [err, setErr] = useState(false)
  useEffect(() => {
    const ac = new AbortController()
    fetchWeather(lat, lng, ac.signal).then(setW).catch((e) => { if (e.name !== 'AbortError') setErr(true) })
    return () => ac.abort()
  }, [lat, lng])
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3">
      <CloudSun className="h-8 w-8 text-amber-500" aria-hidden />
      <div className="text-sm">
        <p className="font-semibold">{t('venue.weather')}</p>
        {w ? (
          <p>{Math.round(w.temperature)} °C · {t(`weather.${weatherKey(w.code)}` as never)} · <Wind className="inline h-3 w-3" /> {w.windSpeed.toFixed(1)} m/s</p>
        ) : err ? <p className="text-muted">{t('venue.weatherUnavailable')}</p> : <p className="text-muted">{t('common.loading')}</p>}
        {w && <p className="text-[11px] text-muted">{t('venue.weatherSource')} · {fmtTime(w.fetchedAt, lang)}</p>}
      </div>
    </div>
  )
}
