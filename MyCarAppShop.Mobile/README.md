# MyCarApp Shop Mobile

Expo app for automotive parts shops. Shops can register/sign in, select supported vehicle brands and part categories, review matching workshop part requests, submit multiple quality/price offers, and manage submitted offers.

## Run

```bash
npm install
npm start
```

Set `EXPO_PUBLIC_API_URL` to the API origin reachable from the device (without `/api/v1`). The default is the local development API used by `MyCarAppWorkshop.Mobile`.

The app registers accounts with the API user type `Shop`. A shop profile must be completed in **Settings** before matching publications are available. Deleting a publication hides it only for the current shop; it does not delete the workshop's request.

Before running the app against a local database, apply the API migrations from the `MyCarApp.Api` folder:

```bash
dotnet ef database update --project src\MyCarApp.Infrastructure.Data\MyCarApp.Infrastructure.Data.csproj --startup-project src\MyCarApp.Api\MyCarApp.Api.csproj
```

## Type check

```bash
npm run typecheck
```
