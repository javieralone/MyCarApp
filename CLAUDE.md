# MyCarApp — Claude Context

## What is this project

Full-stack vehicle management application: users register/login, add cars, track repairs and maintenance reminders, initiate vehicle transfers, and find nearby workshops. Three separate sub-projects in one repository:

| Sub-project | Folder | Purpose |
|---|---|---|
| Backend REST API | `MyCarApp.Api/` | .NET 8 API, source of truth for data |
| Web frontend | `MyCarApp.Web/` | Angular 18 admin/management dashboard |
| Mobile app | `MyCarApp.Mobile/` | React Native + Expo user-facing app |

---

## Stack

### Backend (`MyCarApp.Api/`)
- **.NET 8 (C#)** — Clean Architecture + **CQRS** via **MediatR 13**
- **Entity Framework Core 9** + **SQL Server**
- **Dapper** — used in all Query handlers (read side) for raw SQL performance
- **FluentValidation 12** — command/query validation via pipeline behavior
- **Serilog** + Azure Application Insights for logging
- **JWT Bearer** authentication (Newtonsoft JSON, `StringEnumConverter` for enum serialization)
- **API versioning** — all routes are `api/v{version}/[controller]`; current version is `v1`
- Swagger/OpenAPI available **in Development only**
- Health check endpoint at `/health`

### Web (`MyCarApp.Web/`)
- **Angular 18** — NgModule architecture (not standalone components)
- **PrimeNG 17** + PrimeFlex 3 — UI component library
- **Vite** dev server on **port 5173**
- **TypeScript strict mode**; path aliases: `@app/*`, `@shared/*`, `@core/*`, `@modules/*`
- API URL comes from `src/environments/environment.ts` → currently points to **Azure** (`fdwa8dazdev0001.azurewebsites.net/api/v1`)

### Mobile (`MyCarApp.Mobile/`)
- **React Native 0.79 + Expo 53 + TypeScript 5.8 (strict)**
- **React Navigation 7** — Stack + Bottom Tabs
- **Axios** HTTP client; auth state via **React Context + AsyncStorage**
- Design system in `src/constants/styles.ts`
- **English-only policy**: all identifiers, UI strings, comments must be in English

---

## Folder structure

```
MyCarApp/
├── MyCarApp.Api/
│   ├── src/
│   │   ├── MyCarApp.Api/              # Entry point, controllers, DI wiring
│   │   │   ├── Controllers/           # Thin MediatR dispatchers
│   │   │   ├── Behaviors/             # Logging + Validation pipeline behaviors
│   │   │   └── ConfigureServices/     # StartupExtensions (DI registration)
│   │   ├── MyCarApp.Domain/           # Entities, interfaces, enumerations, exceptions
│   │   ├── MyCarApp.Commands/         # Command handlers (write side) — REAL business logic
│   │   ├── MyCarApp.Queries/          # Query handlers (read side) — REAL business logic
│   │   ├── MyCarApp.Infrastructure.Data/       # EF Core DbContext, repositories, migrations
│   │   └── MyCarApp.Infrastructure.CrossCutting/  # JWT, CORS, Swagger, HealthCheck helpers
│   └── tests/
│       ├── MyCarApp.Commands.Tests/
│       └── MyCarApp.Tests/            # E2E / integration tests
│
├── MyCarApp.Web/
│   └── src/
│       ├── app/
│       │   ├── core/                  # Singleton services, guards, interceptors, layout
│       │   ├── shared/                # Reusable components, pipes, directives
│       │   └── modules/               # Feature modules
│       └── environments/              # environment.ts / environment.prod.ts (API URL here)
│
└── MyCarApp.Mobile/
    └── src/
        ├── components/                # Reusable UI components
        ├── config/api.ts              # API base URL config
        ├── context/AuthContext.tsx    # Auth state (MockAuthService by default!)
        ├── navigation/                # RootNavigator → AuthNavigator / MainNavigator
        ├── screens/                   # Screen components (presentation only)
        ├── services/                  # Business logic + data access
        ├── types/index.ts             # Core interfaces (Car, User, etc.)
        └── constants/styles.ts        # Design system (colors, spacing, typography)
```

---

## Data model (key entities)

| Entity | Key fields |
|---|---|
| User | Id (GUID), Name, Email, Password, audit timestamps |
| Vehicle | Id, UserId (FK), Brand, Model, Alias, LicensePlate, Year, Mileage, VehicleType (enum), Status (enum), Photo |
| VehicleDetails | Id, VehicleId (FK), ChassisNumber, EngineNumber, OilType (enum), OilSae, TirePressure, AcRefrigerantCode |
| VehiclePhoto | Id, VehicleId (FK), PhotoPath |
| VehicleReminder | Id, VehicleId (FK), ReminderDate, ReminderType |
| Repair | Id, VehicleId (FK), WorkshopId (nullable), WorkshopName, Title, RepairDate, Description, Cost, Notes |
| RepairAppointment | Id, UserId, VehicleId, WorkshopId, AppointmentDate (DateOnly), TimeSlot, ServiceType (enum), Status (enum), Notes, EstimatedCompletionDate |
| Transfer | Id, VehicleId (FK), FromUserId, ToUserId, Status |
| Notification | Id, UserId (FK), TransferId (nullable), Type, Status (read/unread) |
| Workshop | Id, Name, Address, PhoneNumber, Email, Latitude, Longitude, SupportedBrands, SupportedServices, Features, OpeningTime, ClosingTime, Rating |
| WorkshopAvailableSlot | Id, WorkshopId (FK), Date (DateOnly), TimeSlot — set by workshop via their own app |

Soft deletes via `CreationTime` / `LastModificationTime` / `IsDeleted` on all entities.

**Enumerations:**

| Enum | Values |
|---|---|
| `VehicleStatus` | Available, Transfering, Unavailable |
| `VehicleType` | (defined in domain) |
| `OilType` | Synthetic, SemiSynthetic, Mineral |
| `ServiceType` | OilChange, TireRotation, BrakeInspection, EngineTuneUp, TransmissionService, BatteryReplacement, AirFilterReplacement, FuelSystemCleaning, WheelAlignment, ExhaustSystemRepair, SuspensionService, CoolingSystemService, ElectricalSystemDiagnostics, GeneralMaintenance |
| `WorkshopServices` | Towing, CreditCards, InvoiceTypeA, MercadoPago |
| `AppointmentStatus` | Scheduled, CheckedIn, InRepair, RepairCompleted, PartsOrdered, PartsReceived, ReadyForPickup, PickedUp, Cancelled, Rejected |

---

## Commands (build / run / test / lint)

### Backend
```bash
cd MyCarApp.Api
dotnet restore
dotnet build
dotnet run --project src/MyCarApp.Api/MyCarApp.Api.csproj
dotnet test                          # all tests
dotnet test tests/MyCarApp.Commands.Tests/
dotnet ef migrations add <Name> --project src/MyCarApp.Infrastructure.Data/MyCarApp.Infrastructure.Data.csproj --startup-project src/MyCarApp.Api/MyCarApp.Api.csproj
dotnet ef database update            # apply migrations (requires local SQL Server)
```

### Web
```bash
cd MyCarApp.Web
npm install
ng serve                             # dev server on localhost:4200
ng build                             # production build
ng build --configuration=dev        # dev build (uses environment.dev.ts)
ng test                              # unit tests
ng lint                              # lint
npx tsc --noEmit                    # type check only
```

### Mobile
```bash
cd MyCarApp.Mobile
npm install
npx expo start                       # dev server (scan QR with Expo Go)
npx expo start --android
npx expo start --ios
npx expo start --web
npx tsc --noEmit                    # type check
npm run lint                         # lint (if configured)
```

---

## Conventions

- **All code in English** (particularly strict in mobile; enforced by README policy)
- **CQRS**: new backend operations → add a Command or Query under `MyCarApp.Commands/` or `MyCarApp.Queries/`; controllers are thin dispatchers only
- **Validators**: FluentValidation validators live alongside their commands; auto-scanned via Scrutor
- **Enums**: serialized as strings (Newtonsoft `StringEnumConverter`) in API responses; stored as strings in DB via `HasConversion<string>()`
- **API responses**: controllers return domain objects directly — no wrapper class. `ApiResponse<T>` has been removed.
- **HTTP status conventions**: mutations that don't return data use `NoContent()` (204); creates use `Created()`; reads use `Ok()`
- **Photo uploads**: multipart form, 5 MB max enforced at `VehiclesController.UploadPhoto`. `Vehicle.Photo` is auto-managed — never set via create/update request. Storage is switchable via `PhotoStorage:Provider` (`Local` or `AzureBlob`).
- **License plate uniqueness**: validated per user (not globally). `DuplicateLicensePlateException` → 409 Conflict
- **User identity**: extracted from JWT claims via `User.GetUserLogged().UserIdentifier` in controllers
- **Angular**: NgModule pattern; add features as new modules under `src/app/modules/`
- **Mobile auth**: always inject `AuthService` interface, not concrete class — supports switching Mock ↔ Real
- **Multi-value fields on Workshop**: `SupportedBrands`, `SupportedServices` (ServiceType enum values), and `Features` (WorkshopServices enum values) are stored as comma-separated strings — no junction tables.

---

## Gotchas / things to watch

### Mobile — critical disconnects

1. **`CarService` does NOT call the API.** It reads/writes to `AsyncStorage` only (`cars_data` key). The mobile app's car data is purely local — no sync with the backend. (`src/services/CarService.ts`)

2. **Auth defaults to mock.** `App.tsx` mounts `<AuthProvider>` without `useRealAuth={true}`, so `MockAuthService` is used. Any login with any credentials will succeed. To enable real auth, pass `useRealAuth={true}` to `<AuthProvider>`.

3. **API base URL is a placeholder.** `src/config/api.ts` has `BASE_URL: 'https://api.mycarapp.com'` — this is not a real endpoint. Needs to be updated to point to the actual backend.

4. **Login URL mismatch.** Mobile calls `/auth/login` but the backend route is `POST /api/v1/login` (via `LoginController`). These don't match.

### Backend

5. **Two `Vehicle` controllers — use `VehiclesController`.** `VehicleController` is a simpler/older single-item + sync controller. `VehiclesController` has the full CRUD, photos, reminders, details, transfers, repairs. New work goes in `VehiclesController`. `RepairsController` has been deleted — repair detail lives at `GET /api/v1/vehicles/{id}/repairs/{repairId}`.

6. **Connection string has a hardcoded dev machine name.** `appsettings.json` → `Server=DESKTOP-AFPJK3U`. Every dev needs their own `appsettings.Local.json` override.

7. **JWT secret is a test key in source control.** `appsettings.json` has `KEYTEST_KEYTEST_KEYTEST_...` as the security key. Never use in production.

8. **Swagger is Development-only.** It won't render on non-dev environments — use `appsettings.Development.json` or run with `ASPNETCORE_ENVIRONMENT=Development`.

9. **CORS only allows `localhost:5173`** (web dev server). Update `CorsOptions.Origins` in appsettings when adding other origins.

10. **Photo storage is Local by default.** `appsettings.json` has `PhotoStorage:Provider = "Local"`. Switch to `"AzureBlob"` and set `PhotoStorage:AzureBlobStorage:ConnectionString` for production. The `IPhotoStorageService` interface has two implementations: `LocalPhotoStorageService` and `AzureBlobPhotoStorageService`.

### Web

11. **`environment.ts` (default dev build) points to localhost** — use `environment.dev.ts` or a local override for local backend development.

12. **`AppConfig.general.siteName` is `'Rework'`** — template artifact, not the real product name.

### Cross-cutting

13. **No `/auth/me` endpoint in the backend.** `RealAuthService` calls `GET /auth/me` to validate the token on startup — this route doesn't exist in the backend controllers. Token refresh/validation is unimplemented.

14. **`VehicleResponse.LastUpdate` is the date of the last repair**, not the entity's `LastModificationTime`. If a vehicle has no repairs, this field is `null`.

15. **Repair list vs detail are two different response shapes.** `GET /vehicles/{id}/repairs` returns `RepairSummaryResponse` (id, title, workshopName, repairDate). `GET /vehicles/{id}/repairs/{repairId}` returns the full `RepairResponse` (adds description, cost, notes, workshopId).

16. **`VehicleResponse` includes `ActiveRepair` (nullable).** Populated when the vehicle has a `RepairAppointment` with status in: `CheckedIn, InRepair, RepairCompleted, PartsOrdered, PartsReceived, ReadyForPickup`. Contains workshop name, address, phone, current status, and estimated completion date. Used to show the active repair banner on mobile.

17. **Workshop availability is set by the workshop, not generated automatically.** Slots come from the `WorkshopAvailableSlots` table (inserted by the workshop management app). `GET /api/v1/workshops/{id}/availability` returns the next 28 days, excluding already-booked slots (appointments with status not in `Cancelled` or `Rejected`). TimeSlot format is `"HH:mm"` (e.g. `"09:00"`).

18. **`RepairAppointment.AppointmentDate` is `DateOnly`** (maps to SQL `date` column). `TimeSlot` is a separate `string` field. Never store datetime+time in `AppointmentDate`. Initial appointment status is `Scheduled`.

19. **Workshop search cap**: `POST /api/v1/workshops/search` filters by radius, sorts by rating DESC, caps at 50, then re-sorts by distance ASC. `isOpen` and `distanceKm` are computed server-side. Haversine formula is used for distance.
