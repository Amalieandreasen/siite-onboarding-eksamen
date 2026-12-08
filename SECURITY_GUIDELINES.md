# Sikkerhed & best practices – Siite Onboarding

Tjekliste til projektet (React/Vite + Express + PostgreSQL på Neon + Render). Bruges både af mig og af Claude.

## 1. Hemmeligheder og `.env`

- [ ] Alle hemmeligheder ligger i `server/.env` og læses via `server/src/config/` – aldrig hardcodet.
- [ ] `server/.env.example` indeholder alle variabelnavne med tomme værdier og en kort forklaring.
- [ ] `.gitignore` dækker alle varianter af `.env`. Anbefalet:
  ```gitignore
  .env
  .env.*
  !.env.example
  *.pem
  *.key
  ```
  (Den nuværende `.gitignore` fanger ikke fx `.env.production` eller `.env.test`.)
- [ ] Tjek at `.env` aldrig har været committet:
  `git log --all --full-history -- "**/.env"`
  Hvis den har: **rotér nøglerne med det samme** (nyt Neon-password, ny `SESSION_SECRET`, ny mail-nøgle). At slette filen fjerner den ikke fra historikken.
- [ ] Produktionsværdier ligger i Render → Environment – ikke i repoet.
- [ ] Forskellige værdier til dev, test og production (separate Neon-branches og forskellige `SESSION_SECRET`).
- [ ] `SESSION_SECRET` er mindst 32 tilfældige bytes.

## 2. GitHub-indstillinger

- [ ] Repoet er privat (NDA).
- [ ] **Secret scanning** og **push protection** er slået til (Settings → Code security).
- [ ] **Dependabot alerts** og **security updates** er slået til.
- [ ] 2FA er aktiveret på GitHub-kontoen.
- [ ] Kun nødvendige personer har adgang (Settings → Collaborators).
- [ ] Branch protection på `main`: ingen force-push og ingen sletning.

## 3. Afhængigheder

- [ ] Kør `npm audit` i roden, `client/` og `server/` jævnligt, og ret høje/kritiske fund.
- [ ] Lock-filerne (`package-lock.json`) committes.
- [ ] Nye pakker skal være velvedligeholdte og bredt brugte – tjek stavningen (typosquatting).
- [ ] Fjern ubrugte pakker.

## 4. Backend (Express + pg)

**Database**
- Altid parametriserede queries:
  ```ts
  // Godt
  await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  // Aldrig
  await pool.query(`SELECT * FROM users WHERE email = '${email}'`);
  ```
- Forbindelse til Neon med SSL (`sslmode=require`).
- Databasebrugeren til appen har kun de rettigheder, den har brug for.

**Input og adgang**
- Valider body, params og query på hvert endpoint (type, længde, format). Overvej et valideringsbibliotek som `zod`.
- Middleware tjekker for hver request: logget ind → korrekt rolle → admin kun egen afdeling.
- Brug id'er fra sessionen, ikke fra request-body, når der tjekkes hvem brugeren er.

**Sessioner og login**
- Session-cookie: `httpOnly: true`, `secure: true` i produktion, `sameSite: 'lax'` eller `'strict'`.
- Nyt session-id ved login (`req.session.regenerate`), og destroy ved logout.
- Gem sessioner i databasen (fx `connect-pg-simple`), ikke i memory, i produktion.
- `app.set('trust proxy', 1)` på Render, så `secure`-cookies virker bag proxy.
- Passwords hashes med bcrypt eller argon2.
- Rate limiting på login (fx `express-rate-limit`) mod brute force.
- Samme fejlbesked ved forkert mail og forkert password.

**Headers og CORS**
- `helmet()` er aktiveret (allerede installeret).
- CORS kun til frontendens eget domæne – ikke `*` med credentials.
- Begræns body-størrelse: `express.json({ limit: '100kb' })`.

**Fejl og logning**
- Central fejl-middleware returnerer generelle beskeder; stack traces kun i development.
- Log aldrig passwords, session-id'er, `DATABASE_URL` eller persondata.

## 5. Frontend (React + Vite)

- Alt i `client/` ender i browseren og er offentligt. Ingen hemmeligheder i `VITE_`-variabler.
- React escaper automatisk – undgå `dangerouslySetInnerHTML`. Hvis det er nødvendigt (fx modultekst), saniter med `DOMPurify`.
- Video-links/embeds: tillad kun kendte domæner.
- Skjulte knapper er ikke sikkerhed – serveren skal altid tjekke rettigheder.
- `fetch` med `credentials: 'include'` til API'et.

## 6. Data og GDPR

- Medarbejderdata er persondata: gem kun det nødvendige.
- Seed- og testdata er fiktive.
- Data ligger i EU (Neon og Render i Frankfurt) – behold det sådan.
- Overvej, hvad der sker med data ved offboarding (sletning/anonymisering).

## 7. Hvis en hemmelighed lækker

1. **Rotér nøglen** med det samme (Neon: reset password; ny `SESSION_SECRET`; ny mail-nøgle). Opdatér Render og `server/.env`.
2. Fjern den fra koden.
3. Tjek logs hos udbyderen for misbrug.
4. Rens evt. git-historikken med `git filter-repo` – først efter nøglen er roteret.

## 8. Arbejdsgang med Claude

- Claude læser kun `server/.env.example`, aldrig `.env`.
- Claude arbejder i den aktuelle branch – ingen nye branches, PR'er, commits eller pushes.
- Claude kører ikke migrationer eller SQL mod databasen.
- Jeg gennemgår ændringerne og committer/pusher selv.
