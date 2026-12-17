const bcrypt = require("bcryptjs");
const User = require("../../../src/models/users.model");
const checkUserByEmail = require("../../../src/helpers/auth");
const generateOTP = require("../../../src/utils/generate.otp");
const generateToken = require("../../../src/utils/generate.token");
const { sendOTPEmail } = require("../../../src/services/email.service");
const {
  registerService,
  loginService,
  forgotPasswordService,
  verifyOtpService,
  resetPasswordService,
} = require("../../../src/services/auth.service");

jest.mock("bcryptjs");
jest.mock("../../../src/models/users.model");
jest.mock("../../../src/helpers/auth");
jest.mock("../../../src/utils/generate.otp");
jest.mock("../../../src/utils/generate.token");
jest.mock("../../../src/services/email.service");


//========================================

describe("auth.service", () => {
  // register service test cases 
  describe("registerService", () => {

    // deactivated account 

    it("throws 403 when existing user with same email/phone is deactivated", async () => {
      User.findOne.mockResolvedValue({ active: false });

      await expect(
        registerService({
          name: "Ali",
          email: "ali@example.com",
          phone: "01012345678",
          password: "Password123",
        }),
      ).rejects.toMatchObject({
        statusCode: 403,
        message: "This account is deactivated. Please contact support.",
      });
    });

    // exist account 

    it("throws 409 when active user already exists with same email/phone", async () => {
      User.findOne.mockResolvedValue({ active: true });

      await expect(
        registerService({
          name: "Ali",
          email: "ali@example.com",
          phone: "01012345678",
          password: "Password123",
        }),
      ).rejects.toMatchObject({
        statusCode: 409,
        message: "Email or phone already exists. Try logging in.",
      });
    });

    it("hashes password, saves new user, strips sensitive fields, and returns token", async () => {
      User.findOne.mockResolvedValue(null);
      bcrypt.hash.mockResolvedValue("hashed-pw");
      generateToken.mockResolvedValue("jwt-token-123");

      const saveMock = jest.fn().mockResolvedValue(undefined);
      User.mockImplementation((data) => ({
        ...data,
        _id: "u-1",
        save: saveMock,
        toObject: () => ({ ...data, _id: "u-1", __v: 0 }),
      }));

      const result = await registerService({
        name: "Ali Hassan",
        email: "ali@example.com",
        phone: "01012345678",
        password: "Password123",
      });

      expect(bcrypt.hash).toHaveBeenCalledWith("Password123", expect.any(Number));
      expect(saveMock).toHaveBeenCalledTimes(1);
      expect(result.token).toBe("jwt-token-123");
      expect(result.password).toBeUndefined();
      expect(result.__v).toBeUndefined();
      expect(result.slug).toBe("ali-hassan");
    });
  });

  describe("loginService", () => {
    it("throws 401 when password does not match", async () => {
      checkUserByEmail.mockResolvedValue({ password: "hashed-pw" });
      bcrypt.compare.mockResolvedValue(false);

      await expect(
        loginService({ email: "a@b.com", password: "wrong" }),
      ).rejects.toMatchObject({
        statusCode: 401,
        message: "Invalid email or password",
      });
    });

    it("returns sanitized user and token on valid credentials", async () => {
      const userDoc = {
        _id: "u-2",
        email: "a@b.com",
        password: "hashed-pw",
        role: "user",
        toObject: () => ({
          _id: "u-2",
          email: "a@b.com",
          password: "hashed-pw",
          role: "user",
          __v: 0,
        }),
      };
      checkUserByEmail.mockResolvedValue(userDoc);
      bcrypt.compare.mockResolvedValue(true);
      generateToken.mockResolvedValue("login-jwt");

      const result = await loginService({ email: "a@b.com", password: "Password123" });

      expect(result.token).toBe("login-jwt");
      expect(result.password).toBeUndefined();
    });
  });

  describe("forgotPasswordService", () => {
    it("generates hashed OTP with 10-minute expiry, saves user, and sends OTP email", async () => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date("2026-12-17T10:00:00.000Z"));

      const userDoc = {
        name: "Sara",
        email: "sara@example.com",
        save: jest.fn().mockResolvedValue(undefined),
      };
      checkUserByEmail.mockResolvedValue(userDoc);
      generateOTP.mockReturnValue("123456");
      bcrypt.hash.mockResolvedValue("hashed-otp");
      sendOTPEmail.mockResolvedValue(undefined);

      const res = await forgotPasswordService({ email: "sara@example.com" });

      expect(userDoc.passwordResetCode).toBe("hashed-otp");
      expect(userDoc.passwordResetExpires).toEqual(
        new Date("2026-12-17T10:10:00.000Z"),
      );
      expect(userDoc.resetCodeVerified).toBe(false);
      expect(userDoc.save).toHaveBeenCalledTimes(1);
      expect(sendOTPEmail).toHaveBeenCalledWith("sara@example.com", "123456", "Sara");
      expect(res).toEqual({ message: "OTP Sent Successfully" });
    });
  });

  describe("verifyOtpService", () => {
    it("throws 404 when no OTP request exists", async () => {
      checkUserByEmail.mockResolvedValue({ passwordResetCode: undefined });

      await expect(
        verifyOtpService({ email: "a@b.com", otp: "123456" }),
      ).rejects.toMatchObject({ statusCode: 404, message: "No OTP Request Found" });
    });

    it("throws 400 when OTP has expired", async () => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date("2026-12-17T10:11:00.000Z"));

      checkUserByEmail.mockResolvedValue({
        passwordResetCode: "hashed-otp",
        passwordResetExpires: new Date("2026-12-17T10:10:00.000Z"),
      });

      await expect(
        verifyOtpService({ email: "a@b.com", otp: "123456" }),
      ).rejects.toMatchObject({ statusCode: 400, message: "Otp Has Expired" });
    });

    it("throws 400 when OTP does not match", async () => {
      checkUserByEmail.mockResolvedValue({
        passwordResetCode: "hashed-otp",
        passwordResetExpires: new Date(Date.now() + 60_000),
      });
      bcrypt.compare.mockResolvedValue(false);

      await expect(
        verifyOtpService({ email: "a@b.com", otp: "000000" }),
      ).rejects.toMatchObject({ statusCode: 400, message: "Invalid OTP" });
    });

    it("marks resetCodeVerified=true and saves user when OTP is valid", async () => {
      const userDoc = {
        passwordResetCode: "hashed-otp",
        passwordResetExpires: new Date(Date.now() + 60_000),
        resetCodeVerified: false,
        save: jest.fn().mockResolvedValue(undefined),
      };
      checkUserByEmail.mockResolvedValue(userDoc);
      bcrypt.compare.mockResolvedValue(true);

      const res = await verifyOtpService({ email: "a@b.com", otp: "123456" });

      expect(userDoc.resetCodeVerified).toBe(true);
      expect(userDoc.save).toHaveBeenCalledTimes(1);
      expect(res).toEqual({ message: "OTP Verified Successfully" });
    });
  });

  describe("resetPasswordService", () => {
    it("throws 400 when OTP has not been verified first", async () => {
      checkUserByEmail.mockResolvedValue({ resetCodeVerified: false });

      await expect(
        resetPasswordService({ email: "a@b.com", password: "NewPassword1" }),
      ).rejects.toMatchObject({
        statusCode: 400,
        message: "Please verify the OTP first",
      });
    });

    it("updates password, sets passwordChangedAt, and clears OTP fields", async () => {
      const userDoc = {
        resetCodeVerified: true,
        passwordResetCode: "hashed-otp",
        passwordResetExpires: new Date(),
        save: jest.fn().mockResolvedValue(undefined),
      };
      checkUserByEmail.mockResolvedValue(userDoc);
      bcrypt.hash.mockResolvedValue("new-hashed-pw");

      const res = await resetPasswordService({
        email: "a@b.com",
        password: "NewPassword1",
      });

      expect(userDoc.password).toBe("new-hashed-pw");
      expect(userDoc.passwordChangedAt).toBeDefined();
      expect(userDoc.passwordResetCode).toBeUndefined();
      expect(userDoc.passwordResetExpires).toBeUndefined();
      expect(userDoc.resetCodeVerified).toBe(false);
      expect(userDoc.save).toHaveBeenCalledTimes(1);
      expect(res.message).toMatch(/Password reset successfully/i);
    });
  });
});
