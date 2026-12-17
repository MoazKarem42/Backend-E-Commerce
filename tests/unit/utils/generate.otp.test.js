const generateOTP = require("../../../src/utils/generate.otp");

describe("generateOTP", () => {
  it("generates a 6-digit numeric string", () => {
    const otp = generateOTP();

    expect(typeof otp).toBe("string");
    expect(otp).toMatch(/^\d{6}$/);
    expect(Number(otp)).toBeGreaterThanOrEqual(100000);
    expect(Number(otp)).toBeLessThanOrEqual(999999);
  });

  it("handles lower and upper Math.random boundaries deterministically", () => {
    const randomSpy = jest.spyOn(Math, "random");

    randomSpy.mockReturnValueOnce(0);
    expect(generateOTP()).toBe("100000");

    randomSpy.mockReturnValueOnce(0.9999999);
    expect(generateOTP()).toBe("999999");
  });
});
