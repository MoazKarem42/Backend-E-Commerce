// Minimal valid 1x1 transparent PNG buffer for Multer / Supertest upload tests
const ONE_PIXEL_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

const createTestImageBuffer = () => Buffer.from(ONE_PIXEL_PNG_BASE64, "base64");

module.exports = {
  createTestImageBuffer,
};
