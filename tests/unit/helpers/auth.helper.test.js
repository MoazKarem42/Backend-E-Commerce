const User = require("../../../src/models/users.model");
const checkUserByEmail = require("../../../src/helpers/auth");
jest.mock("../../../src/models/users.model");

//===========================================

describe("checkUserByEmail helper", () => {
  it("throws 404 when no user matches email", async () => {
    User.findOne.mockResolvedValue(null);

    await expect(checkUserByEmail("missing@example.com")).rejects.toMatchObject({
      statusCode: 404,
      message: "This Email Does Not Exist",
    });
  });

  it("throws 403 when user account is deactivated", async () => {
    User.findOne.mockResolvedValue({ email: "off@example.com", active: false });

    await expect(checkUserByEmail("off@example.com")).rejects.toMatchObject({
      statusCode: 403,
      message: "This account is deactivated. Please contact support.",
    });
  });

  it("returns user when active user exists", async () => {
    const activeUser = { _id: "u1", email: "ok@example.com", active: true };
    User.findOne.mockResolvedValue(activeUser);

    const result = await checkUserByEmail("ok@example.com");

    expect(result).toBe(activeUser);
  });
});
