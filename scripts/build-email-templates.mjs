import { mkdirSync, writeFileSync } from 'node:fs'

const out = new URL('../supabase/email-templates/', import.meta.url).pathname
const font = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"
const link = () => "{{ .ConfirmationURL }}"

const layout = ({ preheader, title, body, cta, note }) => `<!DOCTYPE html>
<html lang="fi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${title}</title>
</head>
<body style="margin:0;padding:0;background:#f4f3ef;-webkit-text-size-adjust:100%;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f4f3ef;">
<tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">
<tr><td style="padding:0 4px 20px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td style="vertical-align:middle;"><img src="https://raw.githubusercontent.com/Aarni10/ludi/main/public/email/logo.png" width="36" height="36" alt="LUDI" style="display:block;border:0;border-radius:9px;"></td>
<td style="vertical-align:middle;padding-left:10px;font-family:${font};font-size:22px;font-weight:800;letter-spacing:-0.5px;color:#141414;">ludi</td>
</tr></table>
</td></tr>
<tr><td style="background:#ffffff;border-radius:16px;padding:40px 36px;font-family:${font};color:#141414;">
<h1 style="margin:0 0 16px;font-size:26px;line-height:32px;font-weight:700;letter-spacing:-0.3px;">${title}</h1>
${body.map((p) => `<p style="margin:0 0 16px;font-size:16px;line-height:24px;color:#3d3b36;">${p}</p>`).join('\n')}
${cta ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0;"><tr><td style="border-radius:10px;background:#141414;">
<a href="${cta.href}" target="_blank" style="display:inline-block;padding:15px 28px;font-family:${font};font-size:16px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:10px;">${cta.label}</a>
</td></tr></table>
<p style="margin:0 0 6px;font-size:13px;line-height:20px;color:#6b6860;">Jos painike ei toimi, kopioi tämä osoite selaimeen:</p>
<p style="margin:0 0 24px;font-size:13px;line-height:20px;word-break:break-all;"><a href="${cta.href}" style="color:#8a6800;text-decoration:underline;">${cta.href}</a></p>` : ''}
<hr style="border:0;border-top:1px solid #e7e4dc;margin:8px 0 20px;">
<p style="margin:0;font-size:13px;line-height:20px;color:#6b6860;">${note}</p>
</td></tr>
<tr><td style="padding:24px 4px 0;font-family:${font};font-size:12px;line-height:18px;color:#8b877d;">
LUDI · Kaikki urheilu samassa apissa<br>
<a href="https://ludisports.fi" style="color:#8b877d;text-decoration:underline;">ludisports.fi</a><br><br>
Tämä viesti lähetettiin osoitteeseen {{ .Email }}, koska sitä käytettiin LUDI-palvelussa. Tämä on automaattinen viesti, eikä siihen voi vastata.
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>
`

const ignore = 'Jos et pyytänyt tätä, voit jättää viestin huomiotta. Tilillesi ei tehdä muutoksia.'

const templates = {
  'confirm-signup': {
    subject: 'Vahvista sähköpostiosoitteesi',
    preheader: 'Yksi klikkaus, niin LUDI-tilisi on valmis.',
    title: 'Vahvista sähköpostiosoitteesi',
    body: ['Kiitos, että liityit LUDIin. Vahvista vielä sähköpostiosoitteesi, niin pääset varaamaan vuoroja ja liittymään peleihin.'],
    cta: { label: 'Vahvista sähköposti', href: link('email') },
    note: 'Jos et luonut LUDI-tiliä, voit jättää viestin huomiotta.',
  },
  'magic-link': {
    subject: 'Kirjautumislinkkisi LUDIin',
    preheader: 'Kirjaudu sisään yhdellä klikkauksella.',
    title: 'Kirjaudu LUDIin',
    body: ['Pyysit kirjautumislinkkiä. Linkki toimii kerran ja vanhenee pian.'],
    cta: { label: 'Kirjaudu sisään', href: link('email') },
    note: ignore,
  },
  'reset-password': {
    subject: 'Vaihda LUDI-salasanasi',
    preheader: 'Pyysit salasanan vaihtoa.',
    title: 'Vaihda salasanasi',
    body: ['Saimme pyynnön vaihtaa tilisi salasana. Jatka alla olevasta painikkeesta. Linkki toimii kerran ja vanhenee pian.'],
    cta: { label: 'Vaihda salasana', href: link('recovery') },
    note: ignore,
  },
  'change-email': {
    subject: 'Vahvista uusi sähköpostiosoitteesi',
    preheader: 'Vahvista sähköpostiosoitteen vaihto.',
    title: 'Vahvista uusi osoite',
    body: ['Pyysit LUDI-tilisi sähköpostin vaihtamista osoitteesta {{ .Email }} osoitteeseen {{ .NewEmail }}. Vahvista muutos alta.'],
    cta: { label: 'Vahvista uusi osoite', href: link('email_change') },
    note: 'Jos et pyytänyt muutosta, älä paina painiketta. Tilisi pysyy ennallaan.',
  },
  'invite-user': {
    subject: 'Sinut on kutsuttu LUDIin',
    preheader: 'Luo tilisi ja pääse mukaan peleihin.',
    title: 'Sinut on kutsuttu LUDIin',
    body: ['LUDIssa löydät pelit, kentät ja porukat läheltäsi. Hyväksy kutsu ja luo tilisi.'],
    cta: { label: 'Hyväksy kutsu', href: link('invite') },
    note: 'Jos et odottanut kutsua, voit jättää viestin huomiotta.',
  },
  reauthentication: {
    subject: 'LUDI-vahvistuskoodisi',
    preheader: 'Vahvistuskoodisi on {{ .Token }}.',
    title: 'Vahvistuskoodisi',
    body: ['Syötä tämä koodi sovellukseen vahvistaaksesi toiminnon:', '<span style="display:inline-block;padding:14px 22px;background:#f4f3ef;border-radius:10px;font-size:30px;line-height:36px;font-weight:700;letter-spacing:6px;color:#141414;">{{ .Token }}</span>'],
    note: ignore,
  },
}

mkdirSync(out, { recursive: true })
const index = []
for (const [name, t] of Object.entries(templates)) {
  writeFileSync(`${out}${name}.html`, layout(t))
  index.push(`| ${name}.html | ${t.subject} |`)
}
writeFileSync(`${out}subjects.md`, `| Tiedosto | Otsikko (Subject) |\n|---|---|\n${index.join('\n')}\n`)
console.log('email templates written')
