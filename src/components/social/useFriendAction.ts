import { useI18n, toast } from '@/hooks'
import { useStore, type FriendResult } from '@/store/useStore'
import type { TKey } from '@/i18n'

export function useFriendAction() {
  const { t } = useI18n()
  const send = useStore((s) => s.sendFriendRequest)
  return (id: string) => { const r: FriendResult = send(id); toast(t(`friends.result.${r}` as TKey)) }
}

