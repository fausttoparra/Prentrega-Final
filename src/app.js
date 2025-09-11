// src/app.js
import express from "express";
import cookieParser from "cookie-parser";
import passport from "passport";
import dotenv from "dotenv";

import { connectDB } from "./config/db.js";
import { initPassport } from "./config/passport.config.js";
import swaggerUi from "swagger-ui-express";
import { swaggerSpecs } from "./config/swagger.js";

// Routers
import sessionsRouter from "./routes/sessions.router.js";
import productsRouter from "./routes/products.router.js";
import cartsRouter from "./routes/carts.router.js";
import usersRouter from "./routes/users.router.js";
import adoptionsRouter from "./routes/adoption.router.js";

dotenv.config();

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Swagger docs
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpecs));

initPassport();
app.use(passport.initialize());

// Rutas
app.use("/api/sessions", sessionsRouter);
app.use("/api/products", productsRouter);
app.use("/api/carts", cartsRouter);
app.use("/api/users", usersRouter);
app.use("/api/adoptions", adoptionsRouter);

app.get("/", (_req, res) => res.send("API OK"));

// Conexión a DB (evitar durante tests)
if (process.env.NODE_ENV !== "test") {
  await connectDB();
}

export default app;
