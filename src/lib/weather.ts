/**
 * Live weather from Open-Meteo (https://open-meteo.com) – free, no API key required.
 * If the request fails we show "weather unavailable"; we never show sample weather as live.
 */
export interface Weather { temperature: number; windSpeed: number; code: number; fetchedAt: string }

export async function fetchWeather(lat: number, lng: number, signal?: AbortSignal): Promise<Weather> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lng.toFixed(4)}&current=temperature_2m,wind_speed_10m,weather_code&wind_speed_unit=ms&timezone=Europe%2FHelsinki`
  const res = await fetch(url, { signal })
  if (!res.ok) throw new Error(`Weather HTTP ${res.status}`)
  const json = await res.json()
  return { temperature: json.current.temperature_2m, windSpeed: json.current.wind_speed_10m, code: json.current.weather_code, fetchedAt: new Date().toISOString() }
}

export function weatherKey(code: number): string {
  if (code === 0) return 'clear'
  if (code <= 3) return 'cloudy'
  if (code <= 48) return 'fog'
  if (code <= 67 || (code >= 80 && code <= 82)) return 'rain'
  if (code <= 77 || code === 85 || code === 86) return 'snow'
  return 'storm'
}
