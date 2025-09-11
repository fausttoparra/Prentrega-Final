// src/config/passport.config.js
import passport from "passport";
import { Strategy as JwtStrategy, ExtractJwt } from "passport-jwt";
import dotenv from "dotenv";
import UserRepository from "../repositories/user.repository.js";
import { cookieName } from "../utils/jwt.js";

dotenv.config();

const userRepo = new UserRepository();

const cookieExtractor = (req) => {
  if (req?.cookies) return req.cookies[cookieName] || null;
  return null;
};

export const initPassport = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    console.warn("⚠️ Falta JWT_SECRET en .env. La estrategia JWT no se inicializará.");
    return;
  }

  passport.use(
    "current",
    new JwtStrategy(
      {
        jwtFromRequest: ExtractJwt.fromExtractors([cookieExtractor]),
        secretOrKey: secret,
      },
      async (jwtPayload, done) => {
        try {
          const user = await userRepo.findById(jwtPayload?.id);
          if (!user) return done(null, false);
          return done(null, user);
        } catch (err) {
          return done(err, false);
        }
      }
    )
  );
};

export default passport;
