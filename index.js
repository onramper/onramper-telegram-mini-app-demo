/* global process */
import "dotenv/config";
import { Bot, InlineKeyboard } from "grammy";

const BOT_TOKEN = process.env.BOT_TOKEN;
const ONRAMPER_API_KEY = process.env.ONRAMPER_API_KEY;
const MINI_APP_BASE_URL = process.env.MINI_APP_BASE_URL?.replace(/\/$/, "");
const ONRAMPER_MODE = process.env.ONRAMPER_MODE || "buy,sell,swap";
const ONRAMPER_EXTRA_PARAMS = process.env.ONRAMPER_EXTRA_PARAMS || "";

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

if (!MINI_APP_BASE_URL) {
  console.error(
    "Missing MINI_APP_BASE_URL. Set your deployed mini app URL in bot/.env",
  );
  process.exit(1);
}

/**
 * Build the mini-app URL for Telegram.
 * The React wrapper receives these params and forwards them to Onramper.
 */
function buildMiniAppUrl() {
  const params = new URLSearchParams({
    apiKey: ONRAMPER_API_KEY,
    mode: ONRAMPER_MODE,
  });

  // Allows generic params from bot backend, e.g. country=us&defaultFiat=USD
  const extraParams = new URLSearchParams(ONRAMPER_EXTRA_PARAMS);
  for (const [key, value] of extraParams.entries()) {
    if (!params.has(key)) params.set(key, value);
  }

  return `${MINI_APP_BASE_URL}/?${params.toString()}`;
}

const bot = new Bot(BOT_TOKEN);

bot.command("start", async (ctx) => {
  await ctx.reply("Welcome! Use /onramp to open the on-ramp widget.");
});

bot.command("onramp", async (ctx) => {
  const url = buildMiniAppUrl();
  const keyboard = new InlineKeyboard().webApp("Open Onramper", url);
  await ctx.reply("Tap below to buy or sell crypto.", {
    reply_markup: keyboard,
  });
  if (process.env.DEBUG_BOT === "1") {
    console.log("[/onramp] Mini app URL:", url);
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
