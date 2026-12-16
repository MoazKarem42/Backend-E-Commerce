const fs = require("fs");
const path = require("path");

const URI_FILE = path.resolve(__dirname, "../.tmp/mongo-uri.json");

module.exports = async () => {
  if (process.env.JEST_SUITE === "unit") {
    return;
  }

  if (globalThis.__MONGOD__) {
    await globalThis.__MONGOD__.stop();
    delete globalThis.__MONGOD__;
  }

  fs.rmSync(URI_FILE, { force: true });
};
