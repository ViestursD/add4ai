# Add4AI — vēsture

Šajā failā fiksē izdarīto darbu, tehniskos atradumus, lēmumus, testus un izvietošanas stāvokli. Neievieto paroles, API atslēgas, tokenus vai klientu datus.

## 2026-12-04 — Projekta repozitorija un sākuma arhitektūras izveide

### Sākotnējā situācija
- Lietotājs izveidojis GitHub repo `ViestursD/add4ai`.
- GitHub repo sākotnēji bija tukšs; default branch `main`.
- Produkta domēns `add4ai.com` ir iegādāts Cloudflare.
- Mac mini ir primārā Git izstrādes vide; Cloudflare paredzēts runtime/infra, GitHub — remote backup un CI.
- `dev.bisam.lv` jau tiek izmantots projektu darbam un kolēģu piesaistei; Add4AI jāreģistrē tur kā atsevišķs projekts/testa mērķis.

### Pieņemtie lēmumi
- Add4AI ir patstāvīgs Add4 saimes produkts.
- Sākam ar minimālu drošu produktu, ko var palaist un pārbaudīt dzīvajā; pārējos moduļus pievieno iteratīvi.
- Pirmā versija: account/organization, viena AI čata vide, viens model provider, BYOK, sarunu vēsture, pamata usage/rate limit un tenant izolācija.
- SSO, vairāki modeļi, aģentu būvētājs, MCP marketplace, pilnvērtīgs DB builder, advanced RAG, white-label un dedicated VM nav pirmā MVP daļa.
- Mac mini ir ikdienas primārā Git darba kopija; GitHub ir attālinātais avots/backup/CI; Cloudflare ir deploy/runtime/infrastruktūra.
- Add4AI tiek sasaistīts ar Add4 produktu saimi caur vēlāk definētiem API līgumiem, nevis tieši koplietojot Add4Video vai BISAM datubāzu tabulas.

### Tenant DB un virtuālās vides modelis
- Shared stateless Worker runtime ar per-tenant server-side autorizāciju ir sākuma modelis.
- Pirmajam MVP: viena shared D1 ar obligātu `tenant_id` katrā tenant-owned ierakstā un cross-tenant negatīvajiem testiem.
- Maksas plānam var ieviest automātisku dedicated D1 pēc tenant izveides, izmantojot idempotentu provisionēšanas job un centrālu tenant→resource reģistru.
- Dedicated D1 pati par sevi neprasa VM; D1 ir pārvaldīts serverless DB, nevis lokāls fails virtuālajā mašīnā.
- Dedicated VM/container ir atsevišķs enterprise compute tier ar atsevišķu izmaksu, drošības un uzturēšanas pamatojumu.
- Cloudflare D1 bindingu/dinamiskās piesaistes, limits un provisioning iespējas jāpārbauda aktuālajā dokumentācijā pirms izvēlēties realizāciju vai radīt remote resursus.

### GitHub sākuma faili
- Izveidots `README.md` — produkta mērķis, MVP tvērums, vide un tenant izolācijas principi.
- Izveidots `AGENTS.md` — izstrādes, drošības, Git un Cloudflare noteikumi.
- Izveidots `plans.md` — MVP, Add4 integrācija, tenant DB/compute tiers un piegādes secība.
- Izveidots `UZDEVUMI.md` — kanoniskais uzdevumu saraksts.
- Izveidots `VESTURE.md` — projekta darba vēsture.

### GitHub commits
- `47a3a9d` — docs: initialize Add4AI project
- `a87874e` — docs: add Add4AI project working rules
- `20b618f` — docs: define Add4AI MVP and isolation architecture
- `cf6890b` — docs: initialize Add4AI task list
- Sākuma vēstures faila commit seko pēc šī ieraksta izveides.

### Pārbaudes un ierobežojumi
- GitHub repozitorija pieejamība un īpašumtiesību/push atļaujas pārbaudītas.
- Sākotnēji tukšs repo tagad satur projekta pamatdokumentāciju.
- Nav izveidots aplikācijas kods, package manifest, Worker, D1, R2 vai Cloudflare DNS konfigurācija.
- Nav veikta production deployment vai secret izmaiņa.
- Mac mini Add4AI checkout vēl nav izveidots; tas ir nākamais lokālās izstrādes solis.
- Esošās lokālās `bisam-cloudflare` un Add4Video darba kopijas netika pārveidotas šī GitHub sākuma darba gaitā.

### Nākamais precīzais solis
Izveidot Mac mini primāro checkout `ViestursD/add4ai`, tad lokāli uzbūvēt minimālo Worker + frontend + testu karkasu. Paralēli Add4AI jāreģistrē `dev.bisam.lv` kā jauns projekts, izvēloties esošo e-pasta uzaicināšanas funkcionalitāti un pārbaudot, ka kolēģiem tiek dotas tikai Add4AI testa tiesības.

## 2026-12-04 — Minimālā Add4AI Worker un publiskās lapas karkass

### Izveidotie lokālie faili
- `.gitignore`, `package.json`, `package-lock.json`, `wrangler.jsonc`.
- `src/index.js`: Worker health endpoint, fail-closed placeholder API maršruts un statisko ASSETS nodošana.
- `web/index.html`, `web/styles.css`: publiskās Add4AI sākumlapas pirmais vizuālais karkass.
- `test/worker.test.mjs`: health, API placeholder un neconfigurētu assets uzvedības testi.
- `docs/architecture.md`: D1/tenant/compute sākotnējā arhitektūras robeža.

### Pārbaudes
- `npm test`: 3/3 PASS.
- `npm run typecheck`: sākotnēji FAIL, jo scripts atsaucās uz vēl neizveidotu `web/app.js`; jālabo uz esošajiem failiem vai jāpievieno App JS.
- Worker dry-run vēl nav veikts.
- Vēl nav D1/R2 bindingu, autentifikācijas, AI provider izsaukumu, DNS vai deploy.


## 2026-12-17 — Cloudflare-first platforma un instalācijas pirmkoda avota izvēle

### Precizētais lēmums
- Add4AI platforma, tās hosted Control Plane, API/runtime un centrālā operacionālā datu glabātuve atrodas Cloudflare infrastruktūrā (Workers + D1 + R2).
- Mac un Mac mini ir izstrādes vai lokāla projekta avoti/klienti, nevis Add4AI platformas hostings vai centrālais vadības punkts.
- GitHub ir izvēles pirmkoda avots un versiju kontroles integrācija, nevis obligāta Add4AI instalācijas prasība.
- Veidojot jaunu instalāciju vai projektu, lietotājam ir jāvar izvēlēties pirmkoda avotu: GitHub, nākotnē GitLab/Bitbucket, tiešu arhīva augšupielādi, iepriekš R2 saglabātu snapshot vai autorizētu lokāla/Docker Node snapshot iesniegšanu.
- Avota izvēle tiek realizēta caur paplašināmu `SourceProvider` adapteru līgumu. Katrs imports tiek fiksēts kā atsevišķs nemaināms snapshot ar avota identitāti, ref un failu manifestu.
- GitHub Actions un automātiska GitHub→Cloudflare deploy plūsma netiek izmantota. Avota importēšana/salīdzināšana un izvietošana ir atsevišķas darbības; deploy prasa skaidru apstiprinājumu.
- Add4AI plānu, uzdevumu, instalāciju, snapshot un audita operacionālie ieraksti jāglabā centrālajā D1/R2 reģistrā; GitHub dokumentācija ir versēta inženierijas kopija, nevis dzīvais operacionālais reģistrs.

### Dokumentācijas izmaiņas
- Atjaunināts `plans.md` ar Cloudflare-first izvietojuma principu un sadaļām par avota izvēli un centrālo reģistru.
- Atjaunināts `UZDEVUMI.md` ar konkrētiem avotu adapteru, snapshot un instalācijas plūsmas uzdevumiem.
- Atjaunināts `AGENTS.md`, lai turpmāk nepieļautu Mac mini/GitHub sajaukšanu ar Add4AI platformas hostingu.
- Šīs izmaiņas ir dokumentācijas lēmumi; tās nenozīmē, ka avotu adapteri, instalācijas UI vai centrālā D1/R2 sinhronizācija jau ir ieviesta.
