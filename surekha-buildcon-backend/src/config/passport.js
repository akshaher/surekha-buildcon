import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { env } from "./env.js";
import { User } from "../models/user.model.js";

export function configurePassport() {
  console.log(process.env.CLIENT_URL, process.env.GOOGLE_CLIENT_ID);
  if (!env.google.clientId || !env.google.clientSecret) {
    console.warn(
      "Google OAuth credentials are not set. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env to enable Google login.",
    );
    return;
  }

  passport.use(
    new GoogleStrategy(
      {
        clientID: env.google.clientId,
        clientSecret: env.google.clientSecret,
        callbackURL: env.google.callbackUrl,
      },
      async (_accessToken, _refreshToken, profile, done) => {
        try {
          const email = profile.emails?.[0]?.value?.toLowerCase();
          if (!email) {
            return done(
              new Error("Google account did not provide an email address."),
            );
          }

          const avatar = profile.photos?.[0]?.value || "";
          const name = profile.displayName || email.split("@")[0];

          let user = await User.findOne({
            $or: [{ googleId: profile.id }, { email }],
          });

          if (user) {
            user.googleId = user.googleId || profile.id;
            user.name = name;
            user.avatar = avatar;
            user.lastLoginAt = new Date();
            await user.save();
          } else {
            user = await User.create({
              googleId: profile.id,
              email,
              name,
              avatar,
              provider: "google",
              lastLoginAt: new Date(),
            });
          }

          return done(null, user);
        } catch (error) {
          return done(error);
        }
      },
    ),
  );

  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id, done) => {
    try {
      const user = await User.findById(id).select("-__v");
      done(null, user || false);
    } catch (error) {
      done(error);
    }
  });
}
