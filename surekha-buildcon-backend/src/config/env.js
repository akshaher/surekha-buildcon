import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const result = dotenv.config({
  path: path.resolve(__dirname, "../../.env"),
  override: true,
});

console.log("DOTENV ERROR:", result.error?.message || "None");

console.log("PARSED KEYS:", Object.keys(result.parsed || {}));

console.log("CLIENT ID IN FILE:", Boolean(result.parsed?.GOOGLE_CLIENT_ID));

console.log("CLIENT ID IN PROCESS:", Boolean(process.env.GOOGLE_CLIENT_ID));

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || "development",
  isProd: process.env.NODE_ENV === "production",
  mongoUri: process.env.MONGO_URI || "",
  clientUrl: process.env.CLIENT_URL || "http://localhost:4200",
  sessionSecret: process.env.SESSION_SECRET || "dev_fallback_session_secret",
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID || "",
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    callbackUrl:
      process.env.GOOGLE_CALLBACK_URL ||
      "http://localhost:5000/api/auth/google/callback",
  },
};
