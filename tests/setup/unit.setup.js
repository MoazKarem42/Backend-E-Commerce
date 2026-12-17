const mongoose = require("mongoose");

jest.mock("nodemailer", () => ({
  createTransport: jest.fn(() => ({
    sendMail: jest.fn().mockResolvedValue({ messageId: "test-message-id" }),
  })),
}));

jest.mock("cloudinary", () => ({
  v2: {
    config: jest.fn(),
    uploader: {
      upload: jest
        .fn()
        .mockResolvedValue({ secure_url: "https://test.cloudinary.local/mock.png" }),
    },
  },
}));

afterEach(() => {
  jest.useRealTimers(); // important for jwt , otp ... 
});

afterAll(() => {
  if (mongoose.connection.readyState !== 0) {
    throw new Error(
      "Unit test isolation violation: unit tests must never open a MongoDB connection.",
    );
  }
});
