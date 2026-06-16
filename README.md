# Brønnøy kommune — IT Helpdesk Enterprise

Denne nettsiden er en enkel prototype for en intern ITIL-basert hjelpdesk-løsning for Brønnøy kommune.

## Hva den gjør

- Gir ansatte mulighet til å logge inn og sende inn nye IT-avvik.
- Lar brukere se egne registrerte saker.
- Gir IT-saksbehandlere et eget grensesnitt for å se alle saker og filtrere på nye saker.
- Bruker Firebase Authentication for innlogging og Firestore for lagring av saker.

## Inneholder

- `index.html` — hovedsiden med layout for pålogging, bruker- og agentvisning.
- `style.css` — stilark for brukergrensesnittet.
- `app.js` — JavaScript-logikken for autentisering, databind og saksflyt.

## Teknologi

- HTML
- CSS
- JavaScript (ES modules)
- Firebase Authentication
- Firebase Firestore

## Oppsett

1. Åpne `index.html` i en nettleser.
2. URL-en laster Firebase-moduler direkte fra CDN.
3. Logg inn med en gyldig bruker som eksisterer i Firebase-prosjektet.

> Merk: For å teste full funksjonalitet må Firebase-prosjektet være riktig konfigurert med `authDomain`, `projectId`, og Firestore-regler.

## Brukerveiledning

- Ansatt:
  - Logg inn med kommunal e-post.
  - Fyll ut tittel, kategori, prioritet og beskrivelse.
  - Send inn saken og se den i listen over egne saker.

- IT-saksbehandler:
  - Logg inn med en e-postadresse som inneholder `it-support`.
  - Se alle saker i systemet.
  - Filtrer på nye saker.
  - Endre status til `Under behandling` eller `Løst`.

## Tilpasning

- Oppdater Firebase-konfigurasjonen i `app.js` hvis du bruker et annet Firebase-prosjekt.
- Endre tekst og styling i `index.html` og `style.css` for å tilpasse design og språk.

## Forbedringer

- Legge til bedre feilhåndtering ved innlogging og databasetilgang.
- Implementere brukerroller og tilgangskontroll i Firestore-reglene.
- Mulighet for å legge til kommentarer og oppdateringer per sak.
- Legge til søk, sortering og mer avansert saksbehandling.
