# Siite Onboarding

Modulopbygget, flersproget platform til onboarding og offboarding af medarbejdere hos Siite ApS. Udviklet som bachelorprojekt på Professionsbachelor i webudvikling, IBA Erhvervsakademi Kolding, 2026.

> Offentlig kopi til eksamen. Siites materiale (videoer, quiz og gennemgang) og den interne offboardingliste er ikke med på grund af NDA. Projektet kan derfor ikke køres med det rigtige indhold lokalt, men det kan ses på live-versionen.

## Live-version

**https://siite-onboarding.onrender.com**

Platformen er online til og med eksamen 8. januar 2027. Render går i dvale ved inaktivitet, så første indlæsning kan tage op til et minut.

Testlogins (admin og medarbejder) står i rapportens bilag og ikke her. Alle brugere på production er fiktive demobrugere. Mails sendes ikke ud, men fanges i en Mailtrap-sandbox.

## Funktioner (MVP)

**Medarbejder**

- Min plan med samlet fremgang og næste modul
- Moduler med video, gennemgang og quiz trukket fra en spørgsmålspulje (bestået ved ≥ 60 %)
- Systemadgange: tjekliste med "Report missing", der sender mail til admins
- Mine opgaver, når medarbejderen er ansvarlig for en offboardingopgave

**Admin**

- Medarbejdere på tværs af afdelinger: opret med invitation, se plan og fremgang, tilføj, fjern og sortér moduler (drag and drop). Admins oprettes uden plan
- Indhold: moduler og planskabeloner pr. jobrolle
- Offboarding: sager med fælles tjekliste i tre kategorier, ansvarlige på tværs af afdelinger og skrivebeskyttelse af lukkede sager
- Organisation: afdelinger (land og standardsprog) og systemer

**Fælles**

- Login med sessioner, invitation og glemt password via engangslinks
- Brugerfladen kan skiftes mellem engelsk og dansk. Modulindhold vises på brugerens sprog, når det findes

## Stack

| Lag       | Teknologi                                                          |
| --------- | ------------------------------------------------------------------ |
| Frontend  | React, TypeScript, Vite, Tailwind CSS, TanStack Query, i18next     |
| Backend   | Node.js, Express 5, TypeScript, zod                                |
| Database  | PostgreSQL (Neon, Frankfurt)                                       |
| Sikkerhed | argon2, sessioner i PostgreSQL, helmet, rate limiting, CSRF-header |
| Mail      | Mailtrap Email Sandbox                                             |
| Test      | Jest, Supertest, REST Client                                       |
| Hosting   | Render (én web service til frontend og API, Frankfurt)             |

## Mappestruktur

```
client/                 React-frontend (Vite)
  src/
    api/                TanStack Query: queries/ og mutations/ pr. emne
    services/           Ét API-modul pr. emne (fetch-kald)
    components/         Komponenter pr. område + ui/ med genbrugelige
    pages/              Én fil pr. side (admin/, employee/, auth/, modules/)
    layouts/            Sideskabeloner
    i18n/               Oversættelser (en.ts, da.ts)
    lib/                Hjælpefunktioner og fælles fetch-wrapper (api.ts)
    types/              Fælles typer
server/                 Express-API
  src/
    routes/             HTTP: validering og statuskoder
    services/           Logik og SQL
    middleware/         Auth, CSRF, rate limiting, validering, fejl
    schemas/            zod-schemaer og JSON Schema for indholdsblokke
    db/                 schema.sql og seed-filer
    etl/ og scripts/    Import af Siites materiale og seed-scripts
    mail/               Mailskabeloner
  requests/             .http-filer til manuel test af API'et
  tests/                Jest-tests
```

## Kommandoer

Kræver Node.js 24. Installér alle afhængigheder med `npm run install:all`.

| Kommando        | Gør                                           |
| --------------- | --------------------------------------------- |
| `npm run dev`   | Starter API (port 3000) og frontend (5173)    |
| `npm test`      | Kører Jest-testene i server                   |
| `npm run lint`  | Kører ESLint i client                         |
| `npm run build` | Bygger client og server                       |
| `npm start`     | Starter den byggede server (bruges af Render) |

## Test

| Type                                                                                                                           | Værktøj                | Hvor                              |
| ------------------------------------------------------------------------------------------------------------------------------ | ---------------------- | --------------------------------- |
| Unit tests af middleware (`requireAuth`, `requireAdmin`)                                                                       | Jest                   | `server/tests/`                   |
| Route-tests: hele Express-appen med middleware, validering og statuskoder. Services er mocket, så testene ikke rører databasen | Jest og Supertest      | `server/tests/`                   |
| Manuelle API-tests mod en kørende server og database                                                                           | REST Client (VS Code)  | `server/requests/*.http`          |
| Sikkerhedstest af 18 trusler fra threat mapping                                                                                | REST Client og browser | `server/requests/safetyTest.http` |
| Brugertest (think-aloud med 3 deltagere)                                                                                       | –                      | Rapportens afsnit 6.3             |

Automatiske integrationstests mod en testdatabase er fravalgt i MVP'en til fordel for brugertest og sikkerhedstest. Neons `test`-branch er reserveret til dem.

`.http`-filerne læser testpasswords fra `server/requests/.env` (se `server/requests/.env.example`).

## Database

PostgreSQL hostes på Neon i region Frankfurt (EU). Neon er valgt frem for Render Postgres, fordi Renders gratis database slettes efter 30 dage, og produktet skal være online til og med eksamen.

| Neon-branch  | Bruges til                                              |
| ------------ | ------------------------------------------------------- |
| `production` | Render (det, vejleder og censor ser)                    |
| `develop`    | Lokal udvikling (`server/.env`)                         |
| `test`       | Reserveret til integrationstests (ikke i brug i MVP'en) |

Der bruges ingen migrationsværktøjer. `schema.sql` er den samlede definition, og ændringer køres som SQL på hver branch: først `develop`, så `production`.

`GET /api/health/db` bekræfter, at serveren kan nå databasen.

## Scripts og import

Scriptene i `server/src/scripts/` og `server/src/etl/` blev kørt i hånden en gang for at lægge Siites materiale ind. De er ikke en del af den kørende platform.

| Script                           | Gør                                                                            |
| -------------------------------- | ------------------------------------------------------------------------------ |
| `importQuiz.ts` + `parseQuiz.ts` | ETL: Siites quiz fra Word (mammoth) → spørgsmål → `questions` i en transaktion |
| `seedModuleContent.ts`           | Modulets indholdsblokke fra JSON, valideret med zod                            |
| `seedTranslation.ts`             | Engelsk oversættelse af et modul                                               |
| `importQuestionTranslations.ts`  | Engelske quizspørgsmål, koblet til de danske                                   |
| `seedTemplates.ts`               | De to standardskabeloner                                                       |
| `setPassword.ts`                 | Sætter et password for en bruger (udvikling)                                   |
| `exportJsonSchema.ts`            | Genererer JSON Schema ud fra zod-schemaet for indholdsblokke                   |

Scriptene kan ikke køres fra dette repository, fordi de kræver Siites materiale i `server/data/`, og det er ikke med af hensyn til fortrolighed.

Scriptene viser den første import, hvor Siites materiale var et samlet modul ("Web Notes og Web Requests"). Modulet blev bagefter delt i tre med en engangs-SQL, der heller ikke er med, fordi den indeholder Siites materiale. Kørt mod databasen i dag vil scriptene derfor ikke finde det oprindelige modul.
