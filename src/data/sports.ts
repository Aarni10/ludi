import type { SportId } from '@/types'

export interface SportMeta { id: SportId; color: string; outdoorPossible: boolean; teamSport: boolean }

export const SPORTS: SportMeta[] = [
  { id: 'football', color: '#1f9d55', outdoorPossible: true, teamSport: true },
  { id: 'futsal', color: '#17804a', outdoorPossible: false, teamSport: true },
  { id: 'floorball', color: '#0e86c9', outdoorPossible: false, teamSport: true },
  { id: 'basketball', color: '#e8702a', outdoorPossible: true, teamSport: true },
  { id: 'volleyball', color: '#d29b00', outdoorPossible: true, teamSport: true },
  { id: 'beach_volley', color: '#dc9a0e', outdoorPossible: true, teamSport: true },
  { id: 'ice_hockey', color: '#1d6fd6', outdoorPossible: true, teamSport: true },
  { id: 'ice_skating', color: '#3b9ee8', outdoorPossible: true, teamSport: false },
  { id: 'padel', color: '#6d4ae0', outdoorPossible: true, teamSport: false },
  { id: 'tennis', color: '#7fa818', outdoorPossible: true, teamSport: false },
  { id: 'badminton', color: '#129e8c', outdoorPossible: false, teamSport: false },
  { id: 'squash', color: '#9450d6', outdoorPossible: false, teamSport: false },
  { id: 'swimming', color: '#0a9fbe', outdoorPossible: true, teamSport: false },
  { id: 'climbing', color: '#d84a3a', outdoorPossible: true, teamSport: false },
  { id: 'gym', color: '#3d4350', outdoorPossible: false, teamSport: false },
  { id: 'group_training', color: '#d9487f', outdoorPossible: true, teamSport: false },
  { id: 'athletics', color: '#c8432f', outdoorPossible: true, teamSport: false },
  { id: 'running', color: '#e2475d', outdoorPossible: true, teamSport: false },
  { id: 'pesapallo', color: '#2756c7', outdoorPossible: true, teamSport: true },
  { id: 'gymnastics', color: '#b84cc4', outdoorPossible: false, teamSport: false },
  { id: 'yoga', color: '#14a37a', outdoorPossible: true, teamSport: false },
]

export const sportMeta = (id: SportId) => SPORTS.find((s) => s.id === id) ?? SPORTS[0]

export const SUGGESTABLE_SPORTS: SportId[] = ['football', 'ice_hockey', 'basketball', 'floorball']
