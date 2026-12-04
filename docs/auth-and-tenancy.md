# Add4AI — autentifikācija un tenant pamats

Statuss: projektēšanas lēmums; vēl nav ieviests kodā vai Cloudflare resursos.
Datums: 2026-12-04

## 1. Autentifikācija

Izvērtētais sākuma variants: Better Auth ar Cloudflare D1 native adapteri.

2026-12-04 npm reģistrā jaunākā versija bija 1.7.29. Tā ir kandidātversija prototipam, nevis vēl apstiprināta production versija; pirms integrācijas jāpārbauda Worker bundle, D1 migrācijas un e-pasta plūsma.

Pamatojums:
- Better Auth jau tiek izmantots Add4Video, tāpēc komanda var izmantot pazīstamu tehnoloģiju.
- Better Auth 1.5+ dokumentē tiešu D1 bindinga atbalstu; 1.7.29 versija pārbaudīta npm reģistrā 2026-12-04.
- Add4AI tomēr uztur savu lietotāju un sesiju datubāzi. Add4Video tabulas vai sesijas netiek koplietotas.
- Nākotnes Add4 Identity/SSO ir atsevišķs līgums, nevis pašreizējās autentifikācijas koplietošana.

MVP autentifikācijas prasības:
- e-pasts un parole;
- e-pasta verifikācija pirms pilnas piekļuves;
- droša sesiju pārvaldība un izrakstīšanās;
- paroles atiestatīšana;
- pieteikšanās mēģinājumu/rate limit aizsardzība;
- tikai HTTPS production vidē;
- e-pasta piegādes adapteris, kas izmanto konfigurētus noslēpumus; nekādi SMTP dati repozitorijā.

Pirms ieviešanas jāizvēlas un jāpārbauda e-pasta piegādes serviss un Better Auth precīzā versija. Migrācijas jāģenerē no fiksētās Better Auth konfigurācijas un jāpārbauda pret lokālo D1. Nekādas publiskas migrācijas endpointa atstāšanas.

## 2. Tenant modelis

- Reģistrācija izveido lietotāju.
- Lietotājs izveido organizāciju (tenant) vai pieņem uzaicinājumu.
- Tenant īpašnieks saņem owner lomu.
- Organizācijai var būt vairāki lietotāji ar member lomu.
- Katrā API pieprasījumā serveris no sesijas iegūst lietotāju un pārbauda membership.
- Klienta nosūtīts tenant ID ir tikai izvēles konteksts; tas nekad nav autorizācijas pierādījums.
- Visi tenant dati tiek pieprasīti ar obligātu tenant scope.
- Tenant-owned tabulām jāiekļauj tenant_id; unikālajiem ierobežojumiem un indeksiem jāņem vērā tenant robeža.

## 3. Pirmās DB tabulas

Autentifikācijas tabulas ģenerē Better Auth no faktiskās konfigurācijas. Lietotnes migrācija sākotnēji satur tikai:
- tenants
- tenant_members
- vēlāk, kad nepieciešams: workspaces, provider_connections, conversations, messages, usage_events.

Neveidojam nākotnes aģentu, RAG, billing vai provisioning tabulas, kamēr nav konkrētas funkcionalitātes.

## 4. Obligātie drošības testi

- anonīms lietotājs nevar piekļūt aizsargātam API;
- neapstiprināts e-pasts nevar izmantot pilnu darba vidi;
- lietotājs nevar piekļūt tenant, kurā nav membership;
- member nevar veikt owner darbības;
- viena tenant lietotājs nevar nolasīt, mainīt vai dzēst cita tenant datus;
- sesijas izbeigšana liedz turpmākus pieprasījumus;
- provider noslēpumi nekad netiek atgriezti klientam vai ierakstīti žurnālos.

## 5. Pirmā ieviešanas secība

1. Fiksēt Better Auth versiju un Cloudflare Workers konfigurācijas prasības.
2. Izveidot lokālo D1 konfigurāciju un autentifikācijas migrācijas.
3. Ievietot auth maršrutus Worker.
4. Izveidot reģistrācijas, pieteikšanās, verifikācijas un paroles atiestatīšanas UI.
5. Izveidot tenant/membership migrāciju un servera autorizācijas slāni.
6. Pievienot negatīvos tenant izolācijas testus.
7. Tikai pēc lokālo testu sekmīgas izpildes sagatavot atsevišķu testa vidi.

## 6. Atsauces

- Better Auth Database: https://better-auth.com/docs/concepts/database
- Better Auth 1.5 release (native Cloudflare D1 support): https://better-auth.com/blog/1-5

