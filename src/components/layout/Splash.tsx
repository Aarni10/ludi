import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { LogoMark, Wordmark } from './Logo'
import { useStore } from '@/store/useStore'
import { useI18n } from '@/hooks'

export function Splash({ onDone }: { onDone: () => void }) {
  const { t } = useI18n()
  const brand = useStore((s) => s.brand)
  useEffect(() => { const id = setTimeout(onDone, 2600); return () => clearTimeout(id) }, [onDone])
  return (
    <motion.div className="fixed inset-0 z-[2000] flex flex-col items-center justify-center bg-white text-[#141414]"
      initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} role="dialog" aria-label={brand.appName}>
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.4, ease: 'easeOut' }}>
        <LogoMark size={88} />
      </motion.div>
      <motion.h1 className="mt-5" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
        <Wordmark size={56} />
      </motion.h1>
      <motion.p className="mt-2 text-lg text-[#6b6860]" initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.7 }}>
        {t('app.slogan')}
      </motion.p>
      <button onClick={onDone} className="absolute bottom-10 right-6 rounded-full bg-[#c99a06] px-4 py-2 text-sm font-semibold hover:bg-[#b88c05]">
        {t('common.skip')}
      </button>
    </motion.div>
  )
}
