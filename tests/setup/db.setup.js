const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const { assertSafeTestEnvironment, assertSafeTestDbUri } = require("./env.guard");

const URI_FILE = path.resolve(__dirname, "../.tmp/mongo-uri.json");

const getWorkerDbName = () => {
  const workerId = process.env.JEST_WORKER_ID || "1";
  return `ecommerce_test_worker_${workerId}`;
};

const getTestDbUri = () => {
  assertSafeTestEnvironment();

  let uri = process.env.TEST_DB_URI;
  if (!uri && fs.existsSync(URI_FILE)) {
    const parsed = JSON.parse(fs.readFileSync(URI_FILE, "utf-8"));
    uri = parsed.uri;
  }

  const dbName = getWorkerDbName();
  assertSafeTestDbUri(uri, dbName);

  return { uri, dbName };
};

const connectTestDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    return mongoose.connection;
  }

  const { uri, dbName } = getTestDbUri();
  await mongoose.connect(uri, { dbName });
  return mongoose.connection;
};

const syncTestIndexes = async () => {
  const models = Object.values(mongoose.connection.models);
  if (models.length === 0) {
    return;
  }

  await Promise.all(models.map((model) => model.syncIndexes()));
};

const clearTestDB = async () => {
  if (mongoose.connection.readyState !== 1) {
    return;
  }

  const collections = Object.values(mongoose.connection.collections);
  await Promise.all(collections.map((collection) => collection.deleteMany({})));
};

const disconnectTestDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
};

module.exports = {
  getWorkerDbName,
  getTestDbUri,
  connectTestDB,
  syncTestIndexes,
  clearTestDB,
  disconnectTestDB,
};
