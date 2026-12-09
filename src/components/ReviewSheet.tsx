import { useState } from 'react'
import { Star } from 'lucide-react'
import { Sheet, Button, Textarea, Field } from '@/components/ui'
import { useI18n, toast } from '@/hooks'
import { useStore } from '@/store/useStore'
import type { Review } from '@/types'

/** Reviews are only offered after a completed interaction (booking/game) – callers must enforce. */
export function ReviewSheet({ open, onClose, target, bookingId }: { open: boolean; onClose: () => void; target: Review['target']; bookingId?: string }) {
  const { t } = useI18n()
  const add = useStore((s) => s.addReview)
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  return (
    <Sheet open={open} onClose={onClose} title={t('review.title')}>
      <div className="space-y-3">
        <div role="radiogroup" aria-label={t('review.rating')} className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} role="radio" aria-checked={rating === n} aria-label={`${n}`} onClick={() => setRating(n)}>
              <Star className={n <= rating ? 'h-8 w-8 fill-amber-400 text-amber-400' : 'h-8 w-8 text-muted'} />
            </button>
          ))}
        </div>
        <Field label={t('review.text')} htmlFor="rv-text"><Textarea id="rv-text" value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} /></Field>
        <Button className="w-full" disabled={text.trim().length < 3} onClick={() => { add({ target, rating, text: text.trim(), bookingId }); toast(t('review.thanks')); onClose() }}>{t('common.submit')}</Button>
      </div>
    </Sheet>
  )
}
