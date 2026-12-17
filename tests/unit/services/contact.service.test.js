const jwt = require("jsonwebtoken");
const Contact = require("../../../src/models/contact.model");
const { createContactService } = require("../../../src/services/contact.service");
const { createMockReq } = require("../../helpers/mock.req.helper");

jest.mock("../../../src/models/contact.model");

describe("contact.service (optional bearer JWT extraction)", () => {
  beforeEach(() => {
    Contact.mockImplementation((data) => ({
      ...data,
      save: jest.fn().mockResolvedValue(undefined),
    }));
  });

  it("extracts user id from Bearer token when request is unauthenticated via middleware", async () => {
    const token = jwt.sign(
      { _id: "507f1f77bcf86cd799439011", email: "u@e.com", role: "user" },
      process.env.JWT_SECRET_KEY,
    );
    const req = createMockReq({
      headers: { authorization: `Bearer ${token}` },
      body: {
        name: "Guest User",
        email: "u@e.com",
        message: "Need support with order",
      },
    });

    const result = await createContactService(req);

    expect(result.user).toBe("507f1f77bcf86cd799439011");
    expect(result.subject).toBe("General Inquiry");
  });

  it("falls back cleanly to guest submission when Bearer token is invalid", async () => {
    const req = createMockReq({
      headers: { authorization: "Bearer invalid.token.here" },
      body: {
        name: "Guest User",
        email: "guest@e.com",
        subject: "Billing",
        message: "Question about invoice",
      },
    });

    const result = await createContactService(req);

    expect(result.user).toBeUndefined();
    expect(result.subject).toBe("Billing");
  });
});
