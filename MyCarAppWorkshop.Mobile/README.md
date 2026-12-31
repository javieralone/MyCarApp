# MyCarApp Taller

Independent Expo app for workshop teams, based on the MyCarApp mobile project.

## Features

- Sign in or create an account with the existing MyCarApp API.
- Set up a workshop profile and save its current location.
- Photograph a license plate, then confirm or enter the plate manually.
- Find a registered vehicle in the database and add it to the workshop as **Ingresado**.
- Record repair details, costs, notes, and an optional invoice photo.

Plate photographs are not processed with OCR in this version. The plate text must be confirmed or typed before searching.

## Run

Install dependencies and start Expo:

```bash
npm install
npm start
```

Set `EXPO_PUBLIC_API_URL` to the API origin when the default local development URL is not suitable for the device or emulator.

The API database must be updated with the `AddWorkshopVehicleIntake` migration before using workshop profile, intake, or repair features.
