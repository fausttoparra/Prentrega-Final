// src/config/swagger.js
import swaggerJSDoc from "swagger-jsdoc";

export const swaggerSpecs = swaggerJSDoc({
  definition: {
    openapi: "3.0.3",
    info: {
      title: "API - Users & Adoptions",
      version: "1.0.0",
      description: "Documentación de la API (Users + Adoptions)",
    },
    servers: [
      {
        url: process.env.BASE_URL || "http://localhost:8080",
        description: "Servidor local/desarrollo",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        User: {
          type: "object",
          properties: {
            _id: { type: "string" },
            first_name: { type: "string" },
            last_name: { type: "string" },
            email: { type: "string", format: "email" },
            role: { type: "string", enum: ["user", "admin"] },
          },
          required: ["first_name", "last_name", "email"],
        },
        CreateUserDTO: {
          type: "object",
          properties: {
            first_name: { type: "string" },
            last_name: { type: "string" },
            email: { type: "string", format: "email" },
            password: { type: "string", format: "password" },
          },
          required: ["first_name", "last_name", "email", "password"],
        },
        LoginDTO: {
          type: "object",
          properties: {
            email: { type: "string", format: "email" },
            password: { type: "string", format: "password" },
          },
          required: ["email", "password"],
        },
      },
    },
  },
  // Los routers donde Swagger buscará anotaciones
  apis: ["./src/routes/*.js"],
});
