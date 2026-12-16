# Portfolio saksagan86

Dit is mijn portfoliosite voor het vak WPFW.

- `frontend`: de React-app (Vite) uit Opdracht 5. Deze haalt alle gegevens uit de eigen API.
- `backend/PortfolioApi`: de ASP.NET Core-API uit Opdracht 3 en 4.
- `backend/PortfolioApi.Tests`: de xUnit-tests.
- In de hoofdmap staan nog de statische HTML-, CSS- en JavaScript-pagina's uit Opdracht 1 en 2.

## Snel starten (frontend + API + database)

1. Zorg dat SQL Server Express draait (zie hieronder).
2. Terminal 1, API: ga naar `backend/PortfolioApi` en voer `dotnet run` uit. De API draait op http://localhost:5274.
3. Terminal 2, React: ga naar `frontend`, voer eenmalig `npm install` uit en daarna `npm run dev`.
4. Open http://localhost:5173 in de browser.

## Backend

De backend is een ASP.NET Core Web API in .NET 10. Ik heb gekozen voor controllers. Voor de database gebruik ik Entity Framework Core 10 met SQL Server Express. Met Swagger UI kun je de API testen.

### Opbouw van de code

De code is verdeeld in lagen:

- `Controllers`: ontvangen de HTTP-requests en geven een antwoord terug (ProjectsController en BlogpostsController).
- `Services`: hier zit de logica en de omzetting van entiteit naar DTO (ProjectService en BlogpostService).
- `Data`: de PortfolioDbContext, die met de database praat. In `Data/Entities` staan de entiteiten Project en Blogpost.
- `Dtos`: de DTO's die de API ontvangt en terugstuurt.
- `Migrations`: de EF Core-migratie waarmee de database wordt aangemaakt.
- `Program.cs`: hier worden de DbContext en de services geregistreerd.

Een request gaat van de controller naar de service, van de service naar de DbContext en dan naar SQL Server. Het resultaat komt als DTO in JSON terug.

### Wat je nodig hebt

- .NET 10 SDK
- SQL Server Express
- De tool dotnet-ef. Installeren: `dotnet tool install --global dotnet-ef --version 10.0.14`

### SQL Server instellen

De connectionstring staat in `appsettings.json`. Er wordt Windows-authenticatie gebruikt, dus er staat geen wachtwoord in de code. Mijn SQL Server heet `localhost\SQLEXPRESS`. Heeft jouw server een andere naam, pas dan het stuk na `Server=` aan.

### Database aanmaken

Ga naar de map `backend/PortfolioApi` en voer uit: `dotnet ef database update`

Dit maakt de database PortfolioDb aan met de tabellen Projects en Blogposts, en (sinds Opdracht 4) de Identity-tabellen voor gebruikers en rollen (AspNetUsers, AspNetRoles, AspNetUserRoles en andere).

De migraties worden ook automatisch toegepast als de applicatie start. Bij het starten worden ook de rollen Gast, Editor en Admin aangemaakt als ze nog niet bestaan (`Data/RolSeeder.cs`). Er worden daarbij geen gebruikers of wachtwoorden aangemaakt.

### Starten

Ga naar de map `backend/PortfolioApi` en voer uit: `dotnet run`

Open daarna http://localhost:5274/swagger in de browser.

### Endpoints

Voor projecten en blogposts zijn er elk vijf endpoints:

- `GET /api/projects` en `GET /api/blogposts`: alles opvragen
- `GET /api/projects/{id}` en `GET /api/blogposts/{id}`: één item opvragen (404 als het id niet bestaat)
- `POST /api/projects` en `POST /api/blogposts`: nieuw item aanmaken
- `PUT /api/projects/{id}` en `PUT /api/blogposts/{id}`: item wijzigen
- `DELETE /api/projects/{id}` en `DELETE /api/blogposts/{id}`: item verwijderen

Iedereen mag de GET-routes gebruiken. POST, PUT en DELETE mogen alleen door een ingelogde gebruiker met de rol Editor of Admin. Zonder login krijg je 401, met een andere rol (bijvoorbeeld Gast) krijg je 403.

## Opdracht 4: inloggen en rollen

Voor gebruikers gebruik ik ASP.NET Core Identity met EF Core. De gebruikers en rollen staan in dezelfde SQL Server-database.

- `POST /api/auth/register`: nieuwe gebruiker maken. Iedere nieuwe gebruiker krijgt de rol Gast. Via deze route kun je nooit Editor of Admin worden.
- `POST /api/auth/login`: inloggen. Als het lukt, stuurt de API een authenticatiecookie terug. Swagger en de browser sturen die cookie daarna automatisch mee.
- `POST /api/auth/logout`: uitloggen.
- `GET /api/auth/me`: laat zien wie er is ingelogd en welke rollen die gebruiker heeft.

### Een gewone gebruiker, Editor en Admin maken (lokaal)

1. Start de API en registreer drie gebruikers via `POST /api/auth/register` in Swagger. Ze krijgen allemaal de rol Gast. Kies zelf een wachtwoord; dat komt nergens in de repository.
2. Open `backend/scripts/rol-toekennen.sql` in SSMS. Vul bij `@Email` het e-mailadres in en bij `@Rol` de rol (`Editor` of `Admin`) en voer het script uit. Doe dit een keer voor de Editor en een keer voor de Admin.
3. Log daarna opnieuw in met die gebruiker. De rollen staan in de cookie, dus na een rolwijziging moet je altijd opnieuw inloggen.

## Opdracht 5: React-frontend

De frontend staat in de map `frontend`. Het is een React-app gemaakt met Vite, in JavaScript, met React Router voor de pagina's.

### Wat je nodig hebt

- Node.js 22.12 of nieuwer (met npm)
- De API en SQL Server uit de vorige hoofdstukken

### Starten

1. Start eerst de API: `dotnet run` in `backend/PortfolioApi`.
2. Ga naar de map `frontend` en voer eenmalig `npm install` uit.
3. Voer `npm run dev` uit en open http://localhost:5173.

Productiebuild maken: `npm run build` in de map `frontend`. De gebouwde bestanden komen in `frontend/dist`.

### Pagina's

- `/projects` en `/projects/:projectId`: lijst en detail van projecten.
- `/blog` en `/blog/:blogpostId`: lijst en detail van blogposts.
- `/login` en `/register`: inloggen en een account maken (nieuw account = Gast).
- Elke andere URL toont "Pagina niet gevonden".

Iedereen kan lezen. Is de gebruiker Editor of Admin, dan toont de app ook knoppen om toe te voegen, te wijzigen en te verwijderen.

### Hoe frontend, API en database lokaal samenwerken

```
Browser (localhost:5173)
   │  fetch("/api/...") met credentials: "include"
   ▼
Vite-ontwikkelserver ── proxy /api ──► ASP.NET Core-API (localhost:5274)
                                          │  Identity leest de cookie, [Authorize] controleert de rol
                                          ▼
                                       EF Core ──► SQL Server (PortfolioDb)
```

- In `frontend/vite.config.js` staat een proxy: elk verzoek naar `/api` gaat door naar `http://localhost:5274`. Daardoor ziet de browser alles op één adres. CORS is dan niet nodig en de Identity-cookie gaat gewoon mee.
- Alle `fetch`-code staat in `frontend/src/api/client.js`. De bestanden `projects.js`, `blogposts.js` en `auth.js` kiezen alleen het pad en de methode. De componenten roepen deze functies aan.
- Na het laden of verversen vraagt `AuthProvider` via `GET /api/auth/me` wie er is ingelogd en met welke rollen.
- Er staan geen wachtwoorden, tokens of sleutels in de frontendcode of in `localStorage`. De aanmelding zit alleen in de Identity-cookie, en die is HttpOnly (JavaScript kan hem niet lezen).
- De knoppen zijn alleen voor het gemak. De API controleert bij iedere POST, PUT en DELETE zelf de rol: zonder login 401, als Gast 403.

### Testrollen

Een nieuw account krijgt altijd de rol Gast. Een Editor of Admin maak je zoals hierboven beschreven met `backend/scripts/rol-toekennen.sql`. Log daarna opnieuw in, zodat de nieuwe rol in de cookie staat.

### Aandachtspunten voor een latere deployment (cookie en CSRF)

- **HTTPS en Secure:** online moet de site via HTTPS draaien en moet de cookie `Secure` zijn, zodat hij alleen over HTTPS wordt verstuurd. Lokaal draait de API op http, dus dat staat nu nog niet aan.
- **HttpOnly:** de Identity-cookie blijft `HttpOnly`, zodat JavaScript hem niet kan uitlezen.
- **SameSite en één adres:** lokaal zorgt de Vite-proxy dat frontend en API hetzelfde adres hebben. Online moeten frontend en `/api` ook via hetzelfde publieke adres bereikbaar zijn, anders zijn CORS- en SameSite-instellingen nodig.
- **CSRF:** de browser stuurt de cookie automatisch mee, ook als een andere website een verzoek laat doen. Voor deployment krijgen schrijfverzoeken daarom een antiforgery-token: de frontend vraagt een token op bij de API en stuurt het mee in een header. De API controleert dat token naast de login en de rol.
- **Geheimen:** de connectionstring en andere geheimen komen online in configuratie of secrets, niet in de repository.

## Opdracht 6: lokaal met Docker Compose

Met Docker Compose draaien database, API en frontend samen in containers. Hiervoor is Docker Desktop nodig. SQL Server Express hoeft hiervoor niet te draaien.

| Service | Image | Wat het doet |
|---|---|---|
| `db` | `mcr.microsoft.com/mssql/server:2022-latest` | SQL Server. De data staat in het benoemde volume `portfolio-data`. |
| `api` | gebouwd met `backend/Dockerfile` | De ASP.NET Core-API op poort 8080 in het Compose-netwerk. |
| `web` | gebouwd met `frontend/Dockerfile` | Nginx levert de React-build en stuurt `/api` door naar `http://api:8080`. |

### Starten

1. Kopieer `.env.example` naar `.env` en kies een eigen wachtwoord voor `MSSQL_SA_PASSWORD` (minstens 8 tekens met hoofdletter, kleine letter, cijfer en leesteken). `.env` staat in `.gitignore` en wordt nooit gecommit.
2. Voer in de hoofdmap van de repository uit: `docker compose up -d --build --wait`
3. Open http://localhost:8080.

Bij het starten past de API zelf de EF Core-migraties toe en maakt de rollen Gast, Editor en Admin aan. De container van SQL Server accepteert de licentie van SQL Server Developer (`ACCEPT_EULA`); die editie is alleen voor ontwikkelen en testen.

### Testrollen in de container

Registreer eerst een account via de website. Ken daarna de rol toe met `backend/scripts/rol-toekennen.sql`, bijvoorbeeld in SSMS met server `127.0.0.1,14333`, login `sa` en het wachtwoord uit `.env`. Log daarna opnieuw in.

### Controleren dat het volume de data bewaart

1. Maak als Editor een project aan.
2. Vervang de containers: `docker compose up -d --force-recreate --wait`
3. Ververs de website: het project bestaat nog, omdat de database in het volume staat.

Stoppen kan met `docker compose down`. Let op: `docker compose down -v` verwijdert ook het volume en dus alle data.

## Opdracht 6: online op Azure

Website: https://portfolio-web.proudtree-c3322b3b.westeurope.azurecontainerapps.io

| Onderdeel | Azure-dienst |
|---|---|
| React + Nginx | Container App `portfolio-web` (publiek, HTTPS) |
| API | Container App `portfolio-api` (alleen intern bereikbaar) |
| Images | Azure Container Registry |
| Database | Azure SQL Database `PortfolioDb` |

De eerste keer kan het laden even duren, omdat de apps en de database in slaap gaan als niemand de site gebruikt.

### Configuratie

- De connectionstring staat als secret in de Container App van de API (`ConnectionStrings__PortfolioDb`), niet in de repository.
- Verder staat op de API: `ASPNETCORE_ENVIRONMENT=Production` en `ASPNETCORE_FORWARDEDHEADERS_ENABLED=true` (Azure doet HTTPS, zo weet de API dat het verzoek via HTTPS kwam).
- De web-app krijgt `API_ORIGIN` met het interne adres van de API.
- GitHub logt in bij Azure met OIDC. In het GitHub-environment `azure` staan alleen ID's en namen als variables (`AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID`, `RESOURCE_GROUP`, `ACR_NAME`, `ACR_LOGIN_SERVER`, `API_APP`, `WEB_APP`), geen wachtwoorden.

### Migraties

De API voert bij het opstarten zelf de EF Core-migraties uit (`RolSeeder`). Een nieuwe versie maakt dus automatisch nieuwe tabellen aan, de bestaande data blijft staan.

### Testrollen online

Registreer via de website (je krijgt Gast). Open in de Azure Portal de database `PortfolioDb` > Query editor en voer `backend/scripts/rol-toekennen.sql` uit zonder de regel `USE PortfolioDb;`. Log daarna opnieuw in.

### Opnieuw publiceren

De workflow `.github/workflows/ci-cd.yml` start bij een push naar `main`:

1. `verify`: backendtests (met een tijdelijke SQL Server) en de React-build. Gaat dit fout, dan stopt de workflow.
2. `publish`: bouwt de twee images en zet ze in de registry.
3. `deploy`: zet de nieuwe images in de Container Apps.

Dus: wijziging maken, committen en pushen naar `main`. De workflow kan ook met de hand gestart worden via Actions > Run workflow.

## Tests

In de map `backend/PortfolioApi.Tests` staat een xUnit-testproject. Het zit samen met de API in de solution `backend/PortfolioApi.slnx`.

De tests starten de echte API in het geheugen en sturen HTTP-requests (met `WebApplicationFactory`). Ze gebruiken een aparte database `PortfolioDb_Test` (zie `appsettings.Testing.json`), zodat de gewone database niet wordt aangeraakt. Die testdatabase wordt bij elke testrun opnieuw aangemaakt.

Tests uitvoeren: ga naar de map `backend` en voer uit: `dotnet test`. Hiervoor moet SQL Server draaien.