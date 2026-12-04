# Add4AI — uzdevumi

Pēdējais atjauninājums: 2026-12-04

Statuss: [ ] nav sākts · [~] procesā · [x] pabeigts

## 1. Projekta sākums un vide

- [x] Izveidots GitHub repozitorijs ViestursD/add4ai.
- [x] Mac mini ir primārā Git izstrādes vide.
- [x] Add4AI checkout atrodas /Volumes/Extreme SSD/20_Add4AI/add4ai.
- [x] Apstiprināta kopējā ārējā SSD projektu mapju struktūra: 10_Add4Video, 20_Add4AI, 30_BISAM.
- [x] Cloudflare noteikts kā runtime/infrastruktūras pakalpojums.
- [x] Izveidots package.json, .gitignore, Wrangler konfigurācija un lokālais testu karkass.
- [x] Izveidots Worker health endpoint un statiskā publiskā sākumlapa.
- [x] Pievienots GitHub Actions CI.
- [x] Lokālie testi, typecheck un Wrangler dry-run izpildīti sekmīgi.
- [x] GitHub Actions CI pārbaude izpildīta sekmīgi.

## 2. Publiskā mājaslapa un Add4 zīmola prezentācija

- [x] Noteikts, ka publiskajai mājaslapai jākomunicē vairāku gadu praktiskā izstrādes, integrēšanas un testēšanas pieredze.
- [x] Noteikts, ka Add4Video, Add4Live un Add4Mail jāparāda lapas augšdaļā.
- [x] Iekļauta Add4Mail un e-pasta AI darbplūsmu iespēja produktu plānā.
- [ ] Izstrādāt Add4AI mājaslapas struktūru un galveno vēstījumu.
- [ ] Izveidot modernu, responsīvu dizainu ar reāliem produkta UI priekšskatījumiem.
- [ ] Sagatavot LV/EN saturu.
- [ ] Skaidri nodalīt jau pieejamās funkcijas no plānotajām.
- [ ] Pievienot Add4Video, Add4Live un Add4Mail produktu saites.

## 3. Autentifikācija un tenant pamats — pašreizējā prioritāte

- [x] Izvērtēts Better Auth kā Add4AI autentifikācijas sākuma risinājums.
- [x] Dokumentēts autentifikācijas un tenant modelis (docs/auth-and-tenancy.md).
- [ ] Fiksēt Better Auth versiju un pārbaudīt Worker/D1 saderību ar minimālu prototipu.
- [ ] Izveidot lokālo D1 konfigurāciju un auth migrācijas.
- [ ] Ieviest reģistrāciju, e-pasta verifikāciju, pieteikšanos un izrakstīšanos.
- [ ] Izvēlēties un pieslēgt e-pasta piegādes servisu.
- [ ] Ieviest tenant un tenant_members modeli.
- [ ] Ieviest servera puses membership/role autorizāciju.
- [ ] Pievienot cross-tenant read/write/delete negatīvos testus.

## 4. Pirmā dzīvo produkta versija (MVP)

- [ ] Publiskā Add4AI sākumlapa ar reģistrācijas/pieteikšanās plūsmu.
- [ ] Organizācijas/Workspace izveide.
- [ ] Owner un member lomas.
- [ ] Viena AI čata darba vide.
- [ ] Pirmais AI provider adapteris (OpenAI-compatible).
- [ ] BYOK API atslēgas droša ievade, šifrēšana un rotācija.
- [ ] Sarunu un ziņojumu saglabāšana.
- [ ] Pamata patēriņa uzskaite un rate limits.
- [ ] Organizācijas pārvaldība un dzēšanas/eksporta pamats.

## 5. dev.bisam.lv testētāju plūsma

- [ ] Reģistrēt Add4AI kā atsevišķu projektu esošajā BISAM Dev projektu reģistrā.
- [ ] Pievienot GitHub repo ViestursD/add4ai un atbilstošu branch.
- [ ] Pārbaudīt esošo e-pastu uzaicināšanas funkcionalitāti un tās faktiskās tiesības.
- [ ] Izveidot Add4AI testa vidi ar atsevišķiem datiem un provider test atslēgām.
- [ ] Nodrošināt kolēģiem tikai Add4AI testētāja piekļuvi.
- [ ] Pārbaudīt piekļuves atsaukšanu un auditu.

## 6. Tenants un datu izolācija

- [x] Definēts shared D1 un obligāts server-side tenant scope kā MVP sākuma modelis.
- [x] Dokumentēta dedicated D1 un dedicated compute atšķirība.
- [ ] Izveidot tenant datu modeli un izolācijas testus.
- [ ] Sagatavot tenant resource registry un provisioning job modeli.
- [ ] Izvērtēt dedicated D1 piekļuves/binding/sharding modeli pirms maksas plāna.
- [ ] Pievienot R2 failu tenant-scope, kad failu glabāšana būs MVP prasība.
- [ ] Projektēt dedicated compute tikai pēc izmaksu un prasību izvērtējuma.

## 7. Add4 ekosistēma

- [ ] Auditēt Add4Video autentifikācijas un Better Auth līgumu.
- [ ] Pārbaudīt Add4Live un Add4Mail identitātes/billing risinājumus.
- [ ] Noskaidrot, vai Add4Mail ir drošs API domēnu un pastkastīšu izveidei/pārvaldībai.
- [ ] Izvērtēt Add4Mail integrāciju: AI e-pasta asistents, ienākošo vēstuļu apstrāde un izejošo paziņojumu sūtīšana.
- [ ] Atsevišķi izvērtēt Cloudflare Email Service transakciju e-pastiem un ienākošo vēstuļu maršrutēšanai.
- [ ] Neizmantot Hetzner/Cloudflare master API atslēgas tieši no AI aģenta; izveidot ierobežotu Add4Mail API starpslāni.
- [ ] Definēt kopīga Add4 Identity/SSO līgumu.
- [ ] Definēt kopīgu produktu abonementu/entitlement API.
- [ ] Saglabāt Add4AI AI provider usage atsevišķu uzskaiti.

## 8. Pēc MVP

- [ ] Pievienot vairākus AI providerus.
- [ ] Pievienot aģentu konfigurāciju un aģentu būvētāju.
- [ ] Pievienot dokumentu zināšanu bāzi un RAG.
- [ ] Pievienot MCP un atlasītus ārējos rīkus.
- [ ] Pievienot customer DB/API savienojumus.
- [ ] Pievienot maksas plānus, quotas un billing.
- [ ] Pievienot automātisku dedicated D1 provisioning attiecīgajiem plāniem.
- [ ] Izvērtēt white-label un atsevišķu customer compute.

## Pašreizējais stāvoklis

- Lokālais Mac mini checkout un GitHub main ir sinhronizēti; turpmākais darbs notiek atsevišķā feature branch.
- Worker un publiskās lapas karkass ir izveidots.
- Testi: 3/3 PASS; typecheck PASS; Wrangler dry-run PASS; GitHub Actions CI PASS.
- Autentifikācija, D1, R2, AI provider un tenant DB vēl nav ieviesti.
- Nav izveidoti Cloudflare remote resursi, DNS ieraksti vai production deployment.
- Nākamais darbs: Better Auth + lokālais D1 prototips, pēc tam tenant/membership autorizācija.

## 9. Arhitektūras lēmumi

- [x] Stateless Worker + frontend + D1 sākuma modelis.
- [x] Tenant scope iegūst no autentificētas sesijas un membership.
- [x] Dedicated D1 neprasa atsevišķu VM.
- [ ] Pirms per-customer D1 production: izvēlēties pārbaudītu dynamic/binding/shard piekļuves modeli un provisioning.
- [ ] Pirms dedicated compute: izstrādāt izolācijas, lifecycle, izmaksu un abuse-control modeli.
