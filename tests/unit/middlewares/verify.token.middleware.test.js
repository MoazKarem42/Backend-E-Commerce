const jwt = require("jsonwebtoken");
const User = require("../../../src/models/users.model");
const verifyTokenMiddleware = require("../../../src/middlewares/verify.token.middleware");
const { ERROR } = require("../../../src/utils/http.status");
const {
  createMockReq,
  createMockRes,
  createMockNext,
} = require("../../helpers/mock.req.helper");

jest.mock("../../../src/models/users.model");

describe("verifyTokenMiddleware", () => {
  it("calls next with 401 when authorization header is missing", async () => {
    const req = createMockReq({ headers: {} });
    const res = createMockRes();
    const next = createMockNext();

    await verifyTokenMiddleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    const err = next.mock.calls[0][0];
    expect(err.statusCode).toBe(401);
    expect(err.statusText).toBe(ERROR);
    expect(err.message).toBe("Token Is Required");
  });

  it("calls next with 401 when JWT signature is invalid", async () => {
    const req = createMockReq({
      headers: { authorization: "Bearer invalid.jwt.token" },
    });
    const res = createMockRes();
    const next = createMockNext();

    await verifyTokenMiddleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    const err = next.mock.calls[0][0];
    expect(err.statusCode).toBe(401);
    expect(err.statusText).toBe(ERROR);
  });

  it("calls next with 401 when JWT is expired", async () => {
    const expiredToken = jwt.sign(
      { _id: "507f1f77bcf86cd799439011", email: "a@b.com", role: "user" },
      process.env.JWT_SECRET_KEY,
      { expiresIn: -10 },
    );
    const req = createMockReq({
      headers: { authorization: `Bearer ${expiredToken}` },
    });
    const res = createMockRes();
    const next = createMockNext();

    await verifyTokenMiddleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    const err = next.mock.calls[0][0];
    expect(err.statusCode).toBe(401);
    expect(err.message).toMatch(/jwt expired/i);
  });

  it("calls next with 401 when user no longer exists in DB", async () => {
    const token = jwt.sign(
      { _id: "507f1f77bcf86cd799439011", email: "a@b.com", role: "user" },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "1h" },
    );
    User.findById.mockResolvedValue(null);
    const req = createMockReq({
      headers: { authorization: `Bearer ${token}` },
    });
    const res = createMockRes();
    const next = createMockNext();

    await verifyTokenMiddleware(req, res, next);

    expect(User.findById).toHaveBeenCalledWith("507f1f77bcf86cd799439011");
    expect(next).toHaveBeenCalledTimes(1);
    const err = next.mock.calls[0][0];
    expect(err.statusCode).toBe(401);
    expect(err.message).toBe("This User No Longer Exists");
  });

  it("calls next with 403 when user account is deactivated", async () => {
    const token = jwt.sign(
      { _id: "507f1f77bcf86cd799439011", email: "a@b.com", role: "user" },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "1h" },
    );
    User.findById.mockResolvedValue({
      _id: "507f1f77bcf86cd799439011",
      role: "user",
      active: false,
    });
    const req = createMockReq({
      headers: { authorization: `Bearer ${token}` },
    });
    const res = createMockRes();
    const next = createMockNext();

    await verifyTokenMiddleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    const err = next.mock.calls[0][0];
    expect(err.statusCode).toBe(403);
    expect(err.message).toBe(
      "This account is deactivated. Please contact support.",
    );
  });

  it("attaches user to req and calls next() when token and active user are valid (supports uppercase Authorization)", async () => {
    const userDoc = {
      _id: "507f1f77bcf86cd799439011",
      email: "active@example.com",
      role: "user",
      active: true,
    };
    const token = jwt.sign(
      { _id: userDoc._id, email: userDoc.email, role: userDoc.role },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "1h" },
    );
    User.findById.mockResolvedValue(userDoc);
    const req = createMockReq({
      headers: { Authorization: `Bearer ${token}` },
    });
    const res = createMockRes();
    const next = createMockNext();

    await verifyTokenMiddleware(req, res, next);

    expect(req.user).toBe(userDoc);
    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith();
  });
});
