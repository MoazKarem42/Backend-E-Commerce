const {
  connectTestDB,
  syncTestIndexes,
  clearTestDB,
  disconnectTestDB,
} = require("./db.setup");

jest.setTimeout(30000);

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

jest.mock("axios", () => ({
  post: jest.fn(() =>
    Promise.reject(
      new Error("Unexpected unmocked axios.post call in integration test"),
    ),
  ),
}));

beforeAll(async () => {
  await connectTestDB();
  await syncTestIndexes();
});

afterEach(async () => {
  jest.useRealTimers();
  await clearTestDB();
});

afterAll(async () => {
  await disconnectTestDB();
});
