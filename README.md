# ISC2 CC Flashcards — Vercel + Apps Script + Google Sheets

A tiny flashcard app for learning ISC2 CC security/networking terms in plain English.

## Architecture

Browser -> Vercel API Routes -> Google Apps Script -> Google Sheets

The browser does not see your Apps Script URL, add-card PIN, or secret token.

## Google Sheet setup

1. Create a Google Sheet.
2. Rename the bottom tab to `Cards`.
3. Add this header row:

```text
id | domain | front | back | source | createdAt
```

You can also import `starter_cards.csv`.

## Apps Script setup

1. In the Google Sheet, go to Extensions -> Apps Script.
2. Paste the code from `apps-script/Code.gs`.
3. In Apps Script, go to Project Settings -> Script Properties.
4. Add this property:

```text
APPS_SCRIPT_SECRET = make-a-long-random-secret
```

5. Deploy -> New deployment -> Web app.
6. Set:
   - Execute as: Me
   - Who has access: Anyone
7. Copy the Web App URL.

## Vercel environment variables

Add these in Vercel Project Settings -> Environment Variables:

```text
APPS_SCRIPT_URL = your Apps Script Web App URL
APPS_SCRIPT_SECRET = same long secret from Apps Script
ADD_CARD_PIN = 1234
```

Do not use `NEXT_PUBLIC_` for these values.

## Local dev

Create `.env.local`:

```text
APPS_SCRIPT_URL="your Apps Script Web App URL"
APPS_SCRIPT_SECRET="same long secret"
ADD_CARD_PIN="1234"
```

Then run:

```bash
npm install
npm run dev
```

## Card style

Keep cards simple:

Front: `NIDS`
Back: `Network Intrusion Detection System. It watches network traffic and alerts when something looks suspicious.`

