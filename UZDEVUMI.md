# Add4AI — uzdevumi

Pēdējais atjauninājums: 2026-12-17

Statuss: `[ ]` nav sākts · `[~]` procesā · `[x]` pabeigts

## 1. Projekta sākums un vide

- [x] Izveidots GitHub repozitorijs `ViestursD/add4ai`.
- [x] Fiksēta Mac mini kā primārā Git izstrādes vide.
- [x] Fiksēts Cloudflare kā runtime un infrastruktūras pakalpojums.
- [x] Fiksēts `dev.bisam.lv` kā iekšējais projekta/testētāju ieejas punkts.
- [ ] Pārbaudīt/izveidot Mac mini primāro checkout uz atbilstoša ārējā SSD ceļa.
- [ ] Izveidot lokālo `.gitignore`, `package.json`, testu karkasu un Worker lokālo izpildi.
- [ ] Izveidot minimālu frontend un Worker health endpoint.
- [ ] Pievienot CI testus GitHub.

## 2. Cloudflare platformas un instalācijas avota izvēle

- [x] Precizēts, ka Add4AI platforma un tās centrālais vadības punkts tiek hostēts Cloudflare infrastruktūrā.
- [x] Precizēts, ka GitHub nav obligāts Add4AI hostings vai instalācijas avots.
- [ ] Izveidot kopīgu `SourceProvider` adaptera līgumu.
- [ ] Jaunas instalācijas/projekta izveidē pievienot avota izvēles soli.
- [ ] Ieviest GitHub avota adapteri ar repository un branch/tag/commit izvēli.
- [ ] Sagatavot paplašināmu adapteru arhitektūru GitLab un Bitbucket.
- [ ] Pievienot tiešu projekta arhīva augšupielādi.
- [ ] Pievienot iespēju izvēlēties iepriekš Cloudflare R2 saglabātu projekta snapshot.
- [ ] Pievienot autorizētu lokālā/Docker Node projekta snapshot iesniegšanu bez patvaļīgas host failu sistēmas piekļuves.
- [ ] Saglabāt katru importu kā nemaināmu snapshot ar avota identitāti, izvēlēto ref un failu manifestu.
- [ ] Nodrošināt, ka avota maiņa nepārraksta iepriekšējo snapshot un neizvieto projektu automātiski.
- [ ] Nodrošināt atsevišķu, skaidri apstiprināmu deploy darbību; neizmantot GitHub Actions automātisko deploy plūsmu.
- [ ] Sinhronizēt Add4AI plānus, uzdevumus, instalācijas un snapshot metadatus ar centrālo D1/R2 reģistru.

## 3. Pirmā dzīvo produkta versija (MVP)

- [ ] Publiskā Add4AI produkta sākumlapa un pieteikšanās.
- [ ] Lietotāja reģistrācija, e-pasta verifikācija un sesija.
- [ ] Tenant/organization izveide.
- [ ] Owner un member lomas.
- [ ] Viena AI čata darba vide.
- [ ] Pirmais AI provider adapteris.
- [ ] BYOK API atslēgas droša ievade, šifrēšana un rotācija.
- [ ] Sarunu un ziņojumu saglabāšana.
- [ ] Minimāla patēriņa uzskaite un rate limits.
- [ ] Konta/organizācijas dzēšanas un datu eksporta pamats.

## 4. dev.bisam.lv testētāju plūsma

- [ ] Reģistrēt Add4AI kā atsevišķu projektu esošajā BISAM Dev projektu reģistrā.
- [ ] Pievienot GitHub repo `ViestursD/add4ai` un atbilstošu branch.
- [ ] Pārbaudīt esošo e-pastu uzaicināšanas funkcionalitāti un tās faktiskās tiesības; neuzskatīt to par automātiski drošu visam Dev panelim.
- [ ] Izveidot Add4AI testa vidi ar atsevišķiem datiem un provider test atslēgām.
- [ ] Nodrošināt kolēģiem tikai Add4AI testētāja piekļuvi; bez GitHub/Codex/Secrets un citu BISAM projektu pārvaldības tiesībām.
- [ ] Pārbaudīt testētāju piekļuves atsaukšanu un auditu.

## 5. Tenants un datu izolācija

- [ ] Izveidot minimālo tenant/org datu modeli.
- [ ] Servera pusē atrisināt tenant no autentificētas sesijas/membership, nevis uzticēties klienta tenant ID.
- [ ] Pievienot cross-tenant read/write denial testus.
- [ ] Sākotnēji izmantot shared D1 ar obligātu tenant scope.
- [ ] Sagatavot tenant resource registry un provisioning job modeli.
- [ ] Izvērtēt dedicated D1 kā maksas plāna resursu, izmantojot aktuālās Cloudflare iespējas un ierobežojumus.
- [ ] Pievienot R2 failu tenant-scope un dzēšanas/retention politiku.
- [ ] Tikai pēc izmaksu un prasību izvērtējuma projektēt dedicated compute/VM tier.

## 6. Add4 ekosistēma

- [ ] Auditēt Add4Video autentifikācijas un Better Auth JWT/JWKS līgumu.
- [ ] Pārbaudīt Add4Live un Add4Mail identitātes/billing risinājumus.
- [ ] Definēt kopīga Add4 Identity/SSO issuer, audience, session revoke un account-linking līgumu.
- [ ] Definēt kopīgu produktu abonementu/entitlement API.
- [ ] Saglabāt Add4AI AI provider usage atsevišķu uzskaiti.

## 7. Pēc MVP

- [ ] Pievienot Anthropic un Google modeļus.
- [ ] Pievienot vairākus aģentus un aģentu konfigurāciju.
- [ ] Pievienot dokumentu zināšanu bāzi un RAG.
- [ ] Pievienot MCP un atlasītus ārējos rīkus.
- [ ] Pievienot customer DB/API savienojumus.
- [ ] Pievienot maksas plānus, quotas un billing.
- [ ] Pievienot automātisku dedicated D1 provisioning attiecīgajiem plāniem.
- [ ] Izvērtēt white-label un atsevišķu customer compute.

## Pašreizējais stāvoklis

- GitHub repo ir izveidots un satur sākuma `README.md`, `AGENTS.md`, `plans.md` un šo uzdevumu sarakstu.
- Produkta kods, Worker, D1/R2, DNS un deploy vēl nav izveidoti.
- Pirmā prioritāte ir lokāls, testējams MVP karkass un droša testeru piekļuve.
- Nekādu production Cloudflare resursu vai DNS izmaiņu bez atsevišķa apstiprinājuma.

## 8. Pirmās arhitektūras piezīmes

- [x] Definēts stateless Worker + frontend + D1 sākuma modelis.
- [x] Definēts tenant-scope obligātais princips un cross-tenant testu prasība.
- [x] Dokumentēts atšķīrums starp dedicated D1 un dedicated VM.
- [ ] Pirms per-customer D1 produkcijas: izvēlēties pārbaudītu dynamic/binding/shard piekļuves modeli un automātisko provisioning.
- [ ] Pirms Dedicated Compute plāna: izstrādāt Container/VM izolācijas, lifecycle, izmaksu un abuse-control modeli.
