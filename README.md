# Onramper TMA Demo Bot

Reference Telegram bot that opens the Onramp Mini App with Onramper configuration.

## What this bot does

- Handles `/start` and `/onramp` commands.
- Builds a Mini App URL with Onramper query params (`apiKey`, `mode`, and optional extras).
- Sends a Telegram `web_app` inline button that opens the Mini App.
- Lets the frontend app forward those params to Onramper.

## Implementation logic

1. Load env config (`BOT_TOKEN`, `ONRAMPER_API_KEY`, etc.).
2. Validate required env vars at startup.
3. Build URL:
   - Base: `MINI_APP_BASE_URL`
   - Required params: `apiKey`, `mode`
   - Optional params: `ONRAMPER_EXTRA_PARAMS` merged without overriding required values
4. On `/onramp`, send `InlineKeyboard().webApp("Open Onramper", url)`.

## Prerequisites

- Node.js `>=20.19.0`
- npm
- Telegram bot token from [@BotFather](https://t.me/BotFather)
- Onramper publishable key (`pk_prod_...`)

## Run this bot

```bash
cd bot
cp .env.example .env
npm install
npm start
```

For local development with file watch:

```bash
npm run dev
```

## Environment variables

| Variable                | Required | Description                                                   |
| ----------------------- | -------- | ------------------------------------------------------------- |
| `BOT_TOKEN`             | yes      | Telegram bot token                                            |
| `ONRAMPER_API_KEY`      | yes      | Onramper publishable widget key                               |
| `MINI_APP_BASE_URL`     | yes      | URL of deployed root app (default included in `.env.example`) |
| `ONRAMPER_MODE`         | no       | `buy`, `sell`, `swap`, or comma-separated list                |
| `ONRAMPER_EXTRA_PARAMS` | no       | Extra widget params, e.g. `country=us&defaultFiat=USD`        |
| `DEBUG_BOT`             | no       | Set `1` to log generated URL                                  |

## Build your own bot and integrate with this app

If you are implementing your own bot (any language/framework), keep this contract:

1. **Host the app** and get a public URL (this repo root app).
2. **Create Mini App URL** in your bot backend:
   - `https://tma.onramper.com/?apiKey=<ONRAMPER_KEY>&mode=buy,sell,swap`
   - Optionally append Onramper params (`defaultFiat`, `defaultCrypto`, etc.) from [Onramper supported widget parameters](https://docs.onramper.com/docs/supported-widget-parameters).
3. **Send Telegram Web App button** from your bot command handler with that URL.
4. **Do not open Onramper directly from the bot** if you want app-level control; open your Mini App URL so it can forward params consistently.

Minimal integration pseudo-flow:

```text
User sends /onramp
-> Bot builds mini-app URL with query params
-> Bot returns web_app button
-> Telegram opens mini app
-> Mini app redirects to buy.onramper.com with same params
```

## Supported widget params

Any query parameter supported by Onramper can be passed via `ONRAMPER_EXTRA_PARAMS`.

Reference: [Onramper supported widget parameters](https://docs.onramper.com/docs/supported-widget-parameters)
