import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { LogoMark } from './Logo'
import { useStore } from '@/store/useStore'
import { useI18n } from '@/hooks'

export function Splash({ onDone }: { onDone: () => void }) {
  const { t } = useI18n()
  const brand = useStore((s) => s.brand)
  useEffect(() => { const id = setTimeout(onDone, 2600); return () => clearTimeout(id) }, [onDone])
  return (
    <motion.div className="fixed inset-0 z-[2000] flex flex-col items-center justify-center bg-[#0a0a0a] text-white"
      initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} role="dialog" aria-label={brand.appName}>
      <motion.div initial={{ scale: 0.4, rotate: -30, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: 'spring', damping: 12, stiffness: 120 }}>
        <LogoMark size={96} />
      </motion.div>
      <motion.h1 className="mt-6 font-display text-6xl font-bold tracking-tight" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.35 }}>
        {brand.appName}
      </motion.h1>
      <motion.p className="mt-2 text-lg text-[#ffd000]" initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.7 }}>
        {t('app.slogan')}
      </motion.p>
      <button onClick={onDone} className="absolute bottom-10 right-6 rounded-full border border-white/30 px-4 py-2 text-sm font-semibold hover:bg-white/10">
        {t('common.skip')}
      </button>
    </motion.div>
  )
}
