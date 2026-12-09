import type { SportId } from '@/types'

export interface SportMeta { id: SportId; color: string; outdoorPossible: boolean; teamSport: boolean }

export const SPORTS: SportMeta[] = [
  { id: 'football', color: '#16a34a', outdoorPossible: true, teamSport: true },
  { id: 'futsal', color: '#15803d', outdoorPossible: false, teamSport: true },
  { id: 'floorball', color: '#0ea5e9', outdoorPossible: false, teamSport: true },
  { id: 'basketball', color: '#f97316', outdoorPossible: true, teamSport: true },
  { id: 'volleyball', color: '#eab308', outdoorPossible: true, teamSport: true },
  { id: 'beach_volley', color: '#f59e0b', outdoorPossible: true, teamSport: true },
  { id: 'ice_hockey', color: '#0284c7', outdoorPossible: true, teamSport: true },
  { id: 'ice_skating', color: '#38bdf8', outdoorPossible: true, teamSport: false },
  { id: 'padel', color: '#7c3aed', outdoorPossible: true, teamSport: false },
  { id: 'tennis', color: '#84cc16', outdoorPossible: true, teamSport: false },
  { id: 'badminton', color: '#14b8a6', outdoorPossible: false, teamSport: false },
  { id: 'squash', color: '#a855f7', outdoorPossible: false, teamSport: false },
  { id: 'swimming', color: '#06b6d4', outdoorPossible: true, teamSport: false },
  { id: 'climbing', color: '#ef4444', outdoorPossible: true, teamSport: false },
  { id: 'gym', color: '#64748b', outdoorPossible: false, teamSport: false },
  { id: 'group_training', color: '#ec4899', outdoorPossible: true, teamSport: false },
  { id: 'athletics', color: '#dc2626', outdoorPossible: true, teamSport: false },
  { id: 'running', color: '#f43f5e', outdoorPossible: true, teamSport: false },
  { id: 'pesapallo', color: '#2563eb', outdoorPossible: true, teamSport: true },
  { id: 'gymnastics', color: '#d946ef', outdoorPossible: false, teamSport: false },
  { id: 'yoga', color: '#10b981', outdoorPossible: true, teamSport: false },
]

export const sportMeta = (id: SportId) => SPORTS.find((s) => s.id === id) ?? SPORTS[0]

/** Sports for which LUDI may auto-suggest games (clearly labelled as suggestions). */
export const SUGGESTABLE_SPORTS: SportId[] = ['football', 'ice_hockey', 'basketball', 'floorball']
