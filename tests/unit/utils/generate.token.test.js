const jwt = require("jsonwebtoken");
const generateToken = require("../../../src/utils/generate.token");

describe("generateToken", () => {
  it("signs a JWT containing email, _id, and role with 24h expiration", async () => {
    const payload = {
      email: "buyer@example.com",
      _id: "507f1f77bcf86cd799439011",
      role: "user",
    };

    const token = await generateToken(payload);
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);

    expect(decoded.email).toBe(payload.email);
    expect(decoded._id).toBe(payload._id);
    expect(decoded.role).toBe(payload.role);
    expect(decoded.exp - decoded.iat).toBe(24 * 60 * 60);
  });
});
