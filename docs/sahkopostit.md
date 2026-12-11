# LUDIn sähköpostit

Pohjat ovat kansiossa `supabase/email-templates/`. Ne tehdään uudelleen komennolla `node scripts/build-email-templates.mjs`.

Linkit vievät nyt osoitteeseen `ludisports.fi` eivätkä Supabasen osoitteeseen. Lähettäjä ja linkit ovat samassa domainissa, mikä vähentää roskapostiriskiä. Sovellus vahvistaa linkin itse.

## 1. Tarkista Site URL

Supabase → **Authentication → URL Configuration**

- **Site URL:** `https://ludisports.fi` (ilman kauttaviivaa lopussa)
- **Redirect URLs:** `https://ludisports.fi/**`

Paina **Save**.

## 2. Liitä pohjat

Supabase → **Authentication → Emails → Templates**. Tee jokaiselle välilehdelle näin:

1. Avaa välilehti.
2. Kirjoita **Subject**-kenttään otsikko alla olevasta taulukosta.
3. Avaa GitHubissa vastaava tiedosto, paina **Raw**, valitse kaikki (Ctrl+A) ja kopioi.
4. Tyhjennä **Message body** ja liitä.
5. Paina **Save changes**.

| Välilehti | Tiedosto | Subject |
|---|---|---|
| Confirm sign up | `confirm-signup.html` | Vahvista sähköpostiosoitteesi |
| Invite user | `invite-user.html` | Sinut on kutsuttu LUDIin |
| Magic link | `magic-link.html` | Kirjautumislinkkisi LUDIin |
| Change email address | `change-email.html` | Vahvista uusi sähköpostiosoitteesi |
| Reset password | `reset-password.html` | Vaihda LUDI-salasanasi |
| Reauthentication | `reauthentication.html` | LUDI-vahvistuskoodisi |

## 3. Lähettäjän nimi

Supabase → **Authentication → Emails → SMTP Settings**

- **Sender email:** `noreply@ludisports.fi`
- **Sender name:** `LUDI`

## 4. Roskaposti: tarkistukset

Resend → **Domains → ludisports.fi**: kaikkien rivien (SPF, DKIM, MX) pitää olla **Verified**.

Resend → **Domains → ludisports.fi → Configuration**: laita **Click tracking** ja **Open tracking** pois päältä. Seurantalinkit näyttävät roskapostilta.

Hostinger → **DNS**: muokkaa `_dmarc`-TXT-tietuetta näin:

```
v=DMARC1; p=none; rua=mailto:dmarc@ludisports.fi; adkim=r; aspf=r
```

Kun viestit ovat kulkeneet pari viikkoa ongelmitta, vaihda `p=none` muotoon `p=quarantine`. Se nostaa luotettavuutta ja on edellytys logolle (kohta 5, vaihtoehto B).

Uusi domain tarvitsee mainetta. Kun viesti tulee roskapostiin, merkitse se **Ei roskapostia**. Pyydä muutamaa kaveria tekemään samoin. Testaa pisteet osoitteessa mail-tester.com.

## 5. Logo lähettäjän kuvaksi

**A. Google-tili (suositus, ilmainen).** Näkyy Gmail-käyttäjille.

1. Mene osoitteeseen accounts.google.com/signup.
2. Valitse **Käytä nykyistä sähköpostiosoitettasi** ja kirjoita `noreply@ludisports.fi`.
3. Google lähettää vahvistuskoodin tähän osoitteeseen. Tarvitset siis postilaatikon tai edelleenlähetyksen osoitteelle (esim. Hostinger-sähköposti tai ImprovMX).
4. Lisää tilin profiilikuvaksi `https://ludisports.fi/email/avatar.png`.

Kuva voi näkyä vasta päivien päästä, eikä Google takaa sitä kaikille.

**B. BIMI (virallinen tapa, maksullinen).** Näkyy Gmailissa, Apple Mailissa ja Yahoossa.

- Vaatii DMARC-asetuksen `p=quarantine` tai `p=reject`.
- Vaatii CMC- tai VMC-sertifikaatin, hinta noin 1000 € vuodessa. VMC vaatii lisäksi rekisteröidyn tavaramerkin.
- Kannattaa vasta, kun käyttäjiä on paljon.

**C. Gravatar.** Ilmainen, mutta Gmail ja Outlook eivät käytä sitä. Ei kannata.
