# laundry flow (Full-Stack Android App Scaffold)

This repository contains a full-stack scaffold for **Laundry Flow**, designed for an Android-first mobile experience with:

- Customer app flows
- Hidden 4-digit admin panel
- Rider (picker) panel and onboarding
- Backend API for orders, services, rider jobs, and settings

## Project Structure

- `mobile/` React Native (Expo) Android-focused client
- `backend/` Node.js + Express API

## Customer Features Included

- Service menu with editable services from admin side.
- Order flow for service selection, address, pickup/delivery times.
- Sunday closure reminder and minimum 24-hour processing model.
- Order tracking stage flow: Picked Up -> Washing -> Ready -> Out for Delivery.
- Terms checkbox on checkout including 5x liability acknowledgement.
- Default payment as COD, with COD fee rate support (10 per 100).
- JazzCash and Easypaisa support fields.
- Home location mode selection: Google Maps live location or manual selection.
- Terms of Service screen with the provided April 2026 terms.
- Logout button and session expiry model (backend returns one-hour session window).

## Admin Features Included

- Hidden admin entry and 4-digit passcode flow.
- Order management endpoints to update order status.
- Customer list endpoint with phone/address delivery references.
- Add/update service pricing and units (`KG`/`PIECE`) from admin.
- Payment number management (JazzCash and Easypaisa).
- Config fields for Google Sheets and Google Drive integration.
- Rider approval/rejection/block support.

## Rider Features Included

- Rider registration endpoint.
- Open jobs feed (pickup and delivery requests).
- Accept job endpoint.
- Rider onboarding document checklist in app UI.
- Rider policy text for damage handling accountability.

## Google Sheets / Drive Integration

`backend/src/googleSync.js` contains integration stubs for:

- Appending orders to Google Sheets
- Appending user signups to Google Sheets
- Uploading rider documents to Google Drive

Wire these stubs with your Google service-account credentials in production.

## Run Backend

```bash
cd backend
npm install
npm run dev
```

## Run Mobile (Android)

```bash
cd mobile
npm install
npm run android
```

## Important Notes

- No currency sign is rendered; values are numeric-only.
- Admin passcode is never displayed in UI.
- Order code is generated as a unique 4-digit value.
- Picker/customer handover copy updated to: ask picker for the code before handing clothes.
