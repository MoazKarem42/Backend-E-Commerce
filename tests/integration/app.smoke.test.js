const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../../src/app");
const Category = require("../../src/models/categories.model");
const { ERROR, FAIL } = require("../../src/utils/http.status");

describe("Express App & Integration Infrastructure Smoke", () => {
  it("connects to an isolated worker test database in MongoMemoryServer", () => {
    expect(mongoose.connection.readyState).toBe(1);
    expect(mongoose.connection.name).toMatch(/^ecommerce_test_worker_/);
  });

  it("returns 404 JSON contract for unknown routes", async () => {
    const res = await request(app).get("/api/does-not-exist");

    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      status: ERROR,
      message: "This Route Not Found",
    });
  });

  it("returns global error JSON contract for handled AppError responses", async () => {
    const res = await request(app).get("/api/products/not-a-valid-object-id");

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      status: 400,
      message: "Invalid Product Id",
      statusText: FAIL,
      data: null,
    });
  });

  it("returns 401 error contract when accessing protected routes without token", async () => {
    const res = await request(app).get("/api/users/me");

    expect(res.status).toBe(401);
    expect(res.body).toEqual({
      status: 401,
      message: "Token Is Required",
      statusText: ERROR,
      data: null,
    });
  });

  it("enforces synced MongoDB unique indexes during integration tests", async () => {
    await Category.create({ name: "Smoke Category", slug: "smoke-category" });

    await expect(
      Category.create({ name: "Smoke Category", slug: "smoke-category-2" }),
    ).rejects.toThrow(/E11000/);
  });

  it("clears collections between tests while preserving unique indexes", async () => {
    const count = await Category.countDocuments();
    expect(count).toBe(0);

    await Category.create({ name: "Smoke Category", slug: "smoke-category" });
    await expect(
      Category.create({ name: "Smoke Category", slug: "smoke-category-2" }),
    ).rejects.toThrow(/E11000/);
  });
});
