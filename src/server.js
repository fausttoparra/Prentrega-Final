// src/server.js
import dotenv from "dotenv";
import app from "./app.js";

dotenv.config();

const PORT = process.env.PORT || 8080;

// arrancar servidor
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server escuchando en http://localhost:${PORT}`);
});
