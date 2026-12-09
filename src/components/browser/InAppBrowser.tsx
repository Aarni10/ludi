import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, ArrowRight, ExternalLink, Lock, LockOpen, RotateCw, Share2, X, Info } from 'lucide-react'
import { useBrowser, useI18n, toast } from '@/hooks'
import { domainOf } from '@/lib/utils'
import { Button } from '@/components/ui'

/**
 * Integrated browser. Uses an iframe where the target site allows embedding. Sites that
 * block embedding (X-Frame-Options / CSP frame-ancestors) are never bypassed – the user is
 * told to open them externally. The iframe is sandboxed and receives no LUDI tokens.
 * Architecture note: on native mobile this component is replaced by a WebView wrapper
 * exposing the same open/close API (see useBrowser).
 */
export function InAppBrowser() {
  const { url, title, history, index, close, go } = useBrowser()
  const { t } = useI18n()
  const [loading, setLoading] = useState(true)
  const [showHint, setShowHint] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!url) return
    setLoading(true)
    setShowHint(false)
    const id = setTimeout(() => setShowHint(true), 3500)
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => { clearTimeout(id); window.removeEventListener('keydown', onKey) }
  }, [url, reloadKey, close])

  const secure = url?.startsWith('https://')
  const share = async () => {
    if (!url) return
    if (navigator.share) { try { await navigator.share({ url, title }) } catch { /* cancelled */ } }
    else { await navigator.clipboard?.writeText(url); toast(t('common.copied')) }
  }

  return (
    <AnimatePresence>
      {url && (
        <motion.div className="fixed inset-0 z-[1500] flex flex-col bg-surface" role="dialog" aria-modal="true" aria-label={title || domainOf(url)}
          initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 300 }}>
          <div className="flex items-center gap-1 border-b border-line px-2 py-2">
            <Button ref={closeRef} variant="ghost" size="icon" onClick={close} aria-label={t('common.close')}><X className="h-5 w-5" /></Button>
            <Button variant="ghost" size="icon" onClick={() => go(-1)} disabled={index <= 0} aria-label={t('common.back')}><ArrowLeft className="h-5 w-5" /></Button>
            <Button variant="ghost" size="icon" onClick={() => go(1)} disabled={index >= history.length - 1} aria-label={t('common.next')}><ArrowRight className="h-5 w-5" /></Button>
            <div className="mx-1 flex min-w-0 flex-1 items-center gap-2 rounded-xl bg-ink/5 px-3 py-2 text-sm">
              {secure ? <Lock className="h-4 w-4 shrink-0 text-emerald-600" aria-label={t('browser.secure')} /> : <LockOpen className="h-4 w-4 shrink-0 text-red-600" aria-label={t('browser.insecure')} />}
              <span className="truncate font-medium">{domainOf(url)}</span>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setReloadKey((k) => k + 1)} aria-label="Reload"><RotateCw className="h-5 w-5" /></Button>
            <Button variant="ghost" size="icon" onClick={share} aria-label={t('common.share')}><Share2 className="h-5 w-5" /></Button>
            <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 w-10 items-center justify-center rounded-xl hover:bg-ink/5" aria-label={t('common.openExternally')}>
              <ExternalLink className="h-5 w-5" />
            </a>
          </div>
          {loading && <div className="h-0.5 w-full overflow-hidden bg-ink/5"><div className="h-full w-1/3 animate-pulse bg-primary" /></div>}
          <div className="flex items-start gap-2 bg-blue-500/10 px-4 py-2 text-xs text-blue-800 dark:text-blue-200">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {t('browser.externalSite')}
          </div>
          <div className="relative flex-1">
            <iframe key={`${url}-${reloadKey}`} src={url} title={title || domainOf(url)} className="h-full w-full border-0 bg-white"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
              referrerPolicy="strict-origin-when-cross-origin" onLoad={() => setLoading(false)} />
            {showHint && (
              <div className="absolute inset-x-3 bottom-3 rounded-2xl border border-line bg-surface p-4 text-sm shadow-xl">
                <p className="text-muted">{t('browser.blockedHint')}</p>
                <div className="mt-3 flex gap-2">
                  <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-2 rounded-xl bg-primary px-3 text-sm font-semibold text-primary-fg">
                    <ExternalLink className="h-4 w-4" /> {t('common.openExternally')}
                  </a>
                  <Button variant="ghost" size="sm" onClick={() => setShowHint(false)}>{t('common.close')}</Button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
