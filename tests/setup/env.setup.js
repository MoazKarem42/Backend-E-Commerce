const path = require("path");
const dotenv = require("dotenv");
const { assertSafeTestEnvironment } = require("./env.guard");

const envTestPath = path.resolve(__dirname, "../../.env.test");
dotenv.config({ path: envTestPath, override: true, quiet: true });

// Never allow inherited shell/dev DB_URL to leak into tests
delete process.env.DB_URL;
process.env.NODE_ENV = "test";

assertSafeTestEnvironment();
