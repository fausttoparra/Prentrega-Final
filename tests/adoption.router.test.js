// tests/adoption.router.test.js
import request from "supertest";
import mongoose from "mongoose";
import app from "../src/app.js";
import { connectTestDB, disconnectTestDB } from "./setupTestDB.js";

import User from "../src/models/user.js";
import Pet from "../src/models/pet.js";
import Adoption from "../src/models/adoption.js";

const OID = () => new mongoose.Types.ObjectId();

describe("Adoptions API", () => {
  let user, pet;

  beforeAll(async () => {
    await connectTestDB();
  });

  afterAll(async () => {
    await disconnectTestDB();
  });

  beforeEach(async () => {
    await Promise.all([
      User.deleteMany({}),
      Pet.deleteMany({}),
      Adoption.deleteMany({}),
    ]);

    user = await User.create({
      first_name: "Fausto",
      last_name: "Parra",
      email: "fausto@test.com",
      password: await User.hashPassword("secret"),
    });

    pet = await Pet.create({
      name: "Balubi",
      specie: "dog",
      adopted: false,
    });
  });

  test("GET /api/adoptions -> 200 y array", async () => {
    const r = await request(app).get("/api/adoptions");
    expect(r.status).toBe(200);
    expect(Array.isArray(r.body)).toBe(true);
  });

  test("POST /api/adoptions -> 201 crea adopción y marca pet.adopted = true", async () => {
    const r = await request(app).post("/api/adoptions").send({
      userId: user._id.toString(),
      petId: pet._id.toString(),
    });

    expect(r.status).toBe(201);
    expect(r.body).toHaveProperty("_id");
    expect(r.body.user).toBe(user._id.toString());
    expect(r.body.pet).toBe(pet._id.toString());

    const savedPet = await Pet.findById(pet._id).lean();
    expect(savedPet.adopted).toBe(true);

    const count = await Adoption.countDocuments();
    expect(count).toBe(1);
  });

  test("POST /api/adoptions -> 400 si faltan campos", async () => {
    const r = await request(app).post("/api/adoptions").send({
      userId: user._id.toString(),
      // falta petId
    });
    expect(r.status).toBeGreaterThanOrEqual(400);
  });

  test("POST /api/adoptions -> 404 si la mascota no existe", async () => {
    const r = await request(app).post("/api/adoptions").send({
      userId: user._id.toString(),
      petId: OID().toString(),
    });
    expect(r.status).toBe(404);
  });

  test("POST /api/adoptions -> 409 si la mascota ya está adoptada", async () => {
    // Primera adopción OK
    await request(app).post("/api/adoptions").send({
      userId: user._id.toString(),
      petId: pet._id.toString(),
    });

    // Segunda adopción sobre la misma mascota
    const r2 = await request(app).post("/api/adoptions").send({
      userId: user._id.toString(),
      petId: pet._id.toString(),
    });
    expect(r2.status).toBe(409);
  });

  test("GET /api/adoptions/:aid -> 200 si existe", async () => {
    const a = await Adoption.create({ user: user._id, pet: pet._id });
    const r = await request(app).get(`/api/adoptions/${a._id}`);
    expect(r.status).toBe(200);
    expect(r.body._id).toBe(a._id.toString());
  });

  test("GET /api/adoptions/:aid -> 404 si no existe", async () => {
    const r = await request(app).get(`/api/adoptions/${OID()}`);
    expect(r.status).toBe(404);
  });

  test("DELETE /api/adoptions/:aid -> 204 si existe", async () => {
    const a = await Adoption.create({ user: user._id, pet: pet._id });
    const r = await request(app).delete(`/api/adoptions/${a._id}`);
    expect(r.status).toBe(204);

    const still = await Adoption.findById(a._id).lean();
    expect(still).toBeNull();
  });

  test("DELETE /api/adoptions/:aid -> 404 si no existe", async () => {
    const r = await request(app).delete(`/api/adoptions/${OID()}`);
    expect(r.status).toBe(404);
  });
});
