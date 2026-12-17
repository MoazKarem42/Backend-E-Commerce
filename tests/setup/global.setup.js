const fs = require("fs");
const path = require("path");
const { MongoMemoryServer } = require("mongodb-memory-server");
require("./env.setup");
const { assertSafeTestDbUri } = require("./env.guard");

const RUNTIME_DIR = path.resolve(__dirname, "../.tmp");
const URI_FILE = path.join(RUNTIME_DIR, "mongo-uri.json");

module.exports = async () => {
  if (process.env.JEST_SUITE === "unit") {
    return;
  }

  let uri = process.env.TEST_DB_URI;
  let managed = false;

  if (!uri) {
    const version = process.env.MONGOMS_VERSION || "7.0.14";
    // run mongo memory server and get uri for use it in tests
    const mongod = await MongoMemoryServer.create({
      binary: { version },
    });
    globalThis.__MONGOD__ = mongod;
    uri = mongod.getUri();
    managed = true;
  }

  assertSafeTestDbUri(uri);

  fs.mkdirSync(RUNTIME_DIR, { recursive: true });
  fs.writeFileSync(URI_FILE, JSON.stringify({ uri, managed }), "utf-8");
};
