import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();

const { JWT_SECRET, COOKIE_NAME } = process.env;

export const signToken = (payload, expiresIn = '1h') =>
  jwt.sign(payload, JWT_SECRET, { expiresIn });

export const verifyToken = (token) => jwt.verify(token, JWT_SECRET);

export const cookieName = COOKIE_NAME || 'token';
