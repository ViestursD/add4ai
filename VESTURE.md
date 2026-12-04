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

## 2026-12-04 — Karkasa pārbaude un autentifikācijas/tenant projektēšana

### Pārbaude
- Apstiprināts, ka Add4AI primārais checkout atrodas pareizajā kopējā ārējā SSD struktūrā: /Volumes/Extreme SSD/20_Add4AI/add4ai.
- Pārbaudīti blakus projektu Git checkout: Add4Video zem 10_Add4Video, BISAM zem 30_BISAM; Add4AI paliek atsevišķs repozitorijs zem 20_Add4AI.
- Pārbaudīts, ka Add4AI lokālais main pirms jaunā darba bija sinhronizēts ar origin/main.
- Atjaunots UZDEVUMI.md: sākuma karkasa darbi un CI atzīmēti kā pabeigti; autentifikācija un tenant pamats noteikti kā nākamā prioritāte.

### Arhitektūras izvērtējums
- Izvērtēts Better Auth kā Add4AI autentifikācijas risinājums, jo tas jau ir Add4Video tehnoloģiju kopā.
- Better Auth 1.5+ oficiāli dokumentē tiešu Cloudflare D1 atbalstu.
- Add4AI identitāte un sesijas paliek atsevišķas no Add4Video līdz nākotnes Add4 Identity/SSO līgumam.
- Izveidots docs/auth-and-tenancy.md ar MVP autentifikācijas, tenant/membership, drošības testu un ieviešanas prasībām.
- Better Auth versija, e-pasta piegādātājs un konkrētais D1 migrācijas process vēl nav fiksēti; pirms ieviešanas tie jāpārbauda prototipā.

### Git
- Izveidots feature zars feat/auth-tenant-foundation.
- Šajā posmā nav veikta Cloudflare remote resursu izveide, DNS izmaiņa vai deployment.


## 2026-12-04 — Add4AI publiskā mājaslapa, Add4 produktu saime un e-pasta iespējas

- `plans.md` papildināts ar modernu, uz uzņēmuma klientiem orientētu mājaslapu kā pirmās kārtas piegādes darbu.
- Galvenais vēstījums: vairāku gadu praktiskā pieredze digitālu produktu izstrādē, integrēšanā un testēšanā; tagad šo pieredzi piedāvājam citiem uzņēmumiem. Netiek izdomāts precīzs gadu skaits vai nepierādīti rezultāti.
- Noteikts, ka Add4Video, Add4Live un Add4Mail redzami mājaslapas augšdaļā.
- Pievienota ideja par Add4Mail kā AI e-pasta darbplūsmu integrāciju: vēstuļu apkopošana, klasifikācija, melnraksti un apstiprināta nosūtīšana.
- Dokumentēta infrastruktūras robeža: Cloudflare Email Service atbalsta transakciju sūtīšanu un ienākošo vēstuļu maršrutēšanu, bet nav pilns hosted mailbox risinājums. Hetzner publiskā Cloud API dokumentācija apliecina infrastruktūras un DNS pārvaldību, nevis universālu pastkastīšu provisionēšanas API.
- Noteikts, ka AI aģenti nedrīkst saņemt tiešas infrastruktūras master API atslēgas; nepieciešams šauri ierobežots Add4Mail API.
- `UZDEVUMI.md` papildināts ar mājaslapas un Add4Mail integrācijas uzdevumiem.
