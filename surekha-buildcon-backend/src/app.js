import express from "express";
import cors from "cors";
import session from "express-session";
import MongoStore from "connect-mongo";
import passport from "passport";
import { env } from "./config/env.js";
import { configurePassport } from "./config/passport.js";
import healthRoutes from "./routes/health.routes.js";
import authRoutes from "./routes/auth.routes.js";
import webHookRoutes from "./routes/webhook.routes.js";

const app = express();

if (env.isProd) {
  app.set("trust proxy", 1);
}

app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  }),
);
app.use(express.json());

app.use(
  session({
    name: "sb.sid",
    secret: env.sessionSecret,
    resave: false,
    saveUninitialized: false,
    store: env.mongoUri
      ? MongoStore.create({
          mongoUrl: env.mongoUri,
          collectionName: "sessions",
          ttl: 60 * 60 * 24 * 7, // 7 days
        })
      : undefined,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: env.isProd,
      maxAge: 1000 * 60 * 60 * 24 * 7,
    },
  }),
);

configurePassport();
app.use(passport.initialize());
app.use(passport.session());

app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/webhooks", webHookRoutes);

app.use((err, _req, res, _next) => {
  console.error("Unhandled server error:", err);
  res.status(err.status || 500).json({
    message: env.isProd
      ? "Internal server error."
      : err.message || "Internal server error.",
  });
});

export default app;
