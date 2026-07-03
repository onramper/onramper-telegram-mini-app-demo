/* global process, Buffer */
import "dotenv/config";
import { Bot } from "grammy";

const BOT_TOKEN = process.env.BOT_TOKEN;
const ONRAMPER_API_KEY = process.env.ONRAMPER_API_KEY;
const ONRAMPER_MODE = process.env.ONRAMPER_MODE || "buy,sell,swap";
const ONRAMPER_EXTRA_PARAMS = process.env.ONRAMPER_EXTRA_PARAMS || "";
const BOT_USERNAME = process.env.BOT_USERNAME?.replace(/^@/, "");
const MINI_APP_SHORT_NAME = process.env.MINI_APP_SHORT_NAME;

if (!BOT_TOKEN) {
  console.error(
    "Missing BOT_TOKEN. Copy bot/.env.example to bot/.env and set BOT_TOKEN.",
  );
  process.exit(1);
}

if (!ONRAMPER_API_KEY) {
  console.error(
    "Missing ONRAMPER_API_KEY. Set your publishable widget key in bot/.env",
  );
  process.exit(1);
}

if (!BOT_USERNAME || !MINI_APP_SHORT_NAME) {
  console.error(
    "Missing BOT_USERNAME and/or MINI_APP_SHORT_NAME. Set them in bot/.env to build shareable links.",
  );
  process.exit(1);
}

// Telegram's `startapp` value only allows [A-Za-z0-9_-] and ~512 chars, so it
// cannot carry a raw `?apiKey=...&mode=...` query string. Encode the params as
// base64url-of-JSON. The mini app decodes this back in `decodeStartParam()`
// (see the frontend served at tma.onramper.com).
function encodeStartParam(params) {
  const json = JSON.stringify(params);
  const encoded = Buffer.from(json, "utf8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  if (encoded.length > 512) {
    throw new Error(
      `startapp payload is ${encoded.length} chars (max 512). Use shorter keys/values.`,
    );
  }
  return encoded;
}

/**
 * Build a shareable deep link: https://t.me/<bot>/<app>?startapp=<encoded>.
 * A shared t.me link can only pass the single `startapp` value, so all
 * Onramper params are base64url-encoded into it.
 */
function buildShareableLink() {
  const startParam = encodeStartParam({
    apiKey: ONRAMPER_API_KEY,
    mode: ONRAMPER_MODE,
    ...Object.fromEntries(new URLSearchParams(ONRAMPER_EXTRA_PARAMS)),
  });

  return `https://t.me/${BOT_USERNAME}/${MINI_APP_SHORT_NAME}?startapp=${startParam}`;
}

const bot = new Bot(BOT_TOKEN);

bot.command("start", async (ctx) => {
  await ctx.reply("Welcome! Use /onramp to get your shareable on-ramp link.");
});

bot.command("onramp", async (ctx) => {
  try {
    const link = buildShareableLink();
    await ctx.reply(
      `Shareable deep link (params are base64url-encoded into startapp):\n\n${link}`,
    );
    if (process.env.DEBUG_BOT === "1") {
      console.log("[/onramp] Shareable link:", link);
    }
  } catch (err) {
    await ctx.reply(err.message);
  }
});

bot.catch((err) => {
  console.error("Bot error:", err);
});

bot.start({
  onStart: () => {
    console.log("Bot is running. Commands: /start, /onramp");
  },
});
