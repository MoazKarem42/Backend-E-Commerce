const sensitiveFields = require("../../../src/utils/sensitive.fields");

describe("sensitiveFields", () => {
  it("strips password and __v from document object and attaches token", () => {
    const mockUserDoc = {
      toObject: jest.fn().mockReturnValue({
        _id: "507f1f77bcf86cd799439011",
        name: "Jane",
        email: "jane@example.com",
        password: "hashed-secret-password",
        __v: 0,
      }),
    };

    const result = sensitiveFields(mockUserDoc, "signed-jwt-token");

    expect(result).toEqual({
      _id: "507f1f77bcf86cd799439011",
      name: "Jane",
      email: "jane@example.com",
      token: "signed-jwt-token",
    });
    expect(result.password).toBeUndefined();
    expect(result.__v).toBeUndefined();
  });
});
