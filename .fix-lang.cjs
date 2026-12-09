const fs = require('fs')
const rep = (f, pairs) => { let s = fs.readFileSync(f, 'utf8'); for (const [a, b] of pairs) { if (!s.includes(a)) { console.error('MISS', f, a.slice(0, 60)); process.exitCode = 1 } s = s.split(a).join(b) } fs.writeFileSync(f, s) }
rep('src/data/demo.ts', [
  ["'Northfield Racket Hall'", "'Pohjolan Mailahalli'"],
  ["'Pulse Gym Collective'", "'Pulssi Kuntokeskus'"],
  ["'Lakeside Sports Hall'", "'Rantasalin Liikuntahalli'"],
  ["'Arena Five Football Hall'", "'Areena 5 Jalkapallohalli'"],
  ["'Smash Bros', 'Net Ninjas', 'Glass Walls', 'Vibora', 'Bandeja Boys', 'Lob Squad', 'Chiquita', 'Por Tres'", "'Lasiseinä', 'Verkkovelhot', 'Smassarit', 'Kulmapallo', 'Bandejaveljet', 'Lobbaajat', 'Hervannan Haukat', 'Kalevan Kärjet'"],
  ["intro: 'Former junior player, coaching beginners.', pitch: 'I make badminton fun for first-timers.', experience: '3 years'", "intro: 'Entinen junioripelaaja, valmennan aloittelijoita.', pitch: 'Teen sulkapallosta hauskaa ensikertalaisille.', experience: '3 vuotta'"],
  ["reviewer: 'system', status: 'submitted', note: 'Application submitted'", "reviewer: 'system', status: 'submitted', note: 'Hakemus lähetetty'"],
  ["pitch: 'Two new indoor pitches, flexible evening slots.', bookingSystem: 'Own calendar'", "pitch: 'Kaksi uutta sisäkenttää ja joustavia iltavuoroja.', bookingSystem: 'Oma kalenteri'"],
  ["privateNotes: ['Check business ID from YTJ before approval.']", "privateNotes: ['Tarkista Y-tunnus YTJ:stä ennen hyväksyntää.']"],
  ["note: 'Started review'", "note: 'Käsittely aloitettu'"],
  ["sports: 'beach volley'", "sports: 'beach volley'"],
  ["pitch: 'Year-round beach volley for adults.'", "pitch: 'Beach volleyta aikuisille ympäri vuoden.'"],
  ["note: 'Please add the club registration number.'", "note: 'Lisää yhdistysrekisterinumero.'"],
])
rep('src/store/useStore.ts', [
  ["reason: 'Demo report: suspected spam'", "reason: 'Epäilty roskaposti'"],
  ["note: 'Submitted' }", "note: 'Hakemus lähetetty' }"],
  ["note: submit ? 'Submitted' : 'Draft saved'", "note: submit ? 'Hakemus lähetetty' : 'Luonnos tallennettu'"],
])
rep('src/pages/dev/DevPage.tsx', [
  ["name: 'Leo A. (demo)'", "name: 'Leo A.'"],
  ["intro: 'Generated demo application.', pitch: 'Demo pitch.', experience: '2 years'", "intro: 'Jalkapallovalmentaja Nokialta.', pitch: 'Tekniikkatreenejä junioreille.', experience: '2 vuotta'"],
  ["note: 'Simulated'", "note: 'Hakemus lähetetty'"],
  ["toast('Access denied'", "toast(t('dev.denied')"],
])
rep('src/pages/dev/ApplicationsAdmin.tsx', [
  ["<td>{h.reviewer}</td>", "<td>{h.reviewer === 'system' || h.reviewer === 'applicant' ? t(`reviewer.${h.reviewer}`) : h.reviewer}</td>"],
  ["<Lock className=\"h-3 w-3\" />{d.storage}</Badge>", "<Lock className=\"h-3 w-3\" />{t('dev.privateFile')}</Badge>"],
  [">Reviewer<", ">{t('dev.reviewer')}<"],
])
rep('src/pages/SettingsPage.tsx', [
  ["'(local demo)'", "''"],
])
rep('src/pages/EventsPage.tsx', [["aria-label=\"score\"", "aria-label={t('events.score')}"]])
rep('src/components/layout/AppShell.tsx', [[">Skip to content<", ">{t('a11y.skip')}<"]])
