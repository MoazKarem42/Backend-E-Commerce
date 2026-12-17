const ALLOWED_TEST_HOSTS = new Set(["127.0.0.1", "localhost", "::1"]);

// check test env again ( should be test not production)
const assertSafeTestEnvironment = () => {
  if (process.env.NODE_ENV !== "test") {
    throw new Error(
      `Unsafe test execution blocked: NODE_ENV must be "test" (received "${process.env.NODE_ENV}").`,
    );
  }

  if (process.env.DB_URL && process.env.DB_URL.trim() !== "") {
    throw new Error(
      "Unsafe test execution blocked: DB_URL must be unset in the test environment.",
    );
  }
};

// check db uri and db name again
const assertSafeTestDbUri = (uri, dbName) => {
  if (!uri || typeof uri !== "string") {
    throw new Error("Unsafe test DB URI blocked: URI is missing or invalid.");
  }

  const normalized = uri.trim().toLowerCase();

  if (
    normalized.startsWith("mongodb+srv://") ||
    normalized.includes("mongodb.net")
  ) {
    throw new Error(
      `Unsafe test DB URI blocked: remote/Atlas URI is forbidden in tests (${uri}).`,
    );
  }

  let parsed;
  try {
    parsed = new URL(uri);
  } catch (err) {
    throw new Error(`Unsafe test DB URI blocked: malformed URI (${uri}).`);
  }

  //check hostname if local and ipv4 only 
  const hostname = parsed.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (!ALLOWED_TEST_HOSTS.has(hostname)) {
    throw new Error(
      `Unsafe test DB URI blocked: host "${hostname}" is not a local loopback test host.`,
    );
  }

  if (dbName && !/^ecommerce_test_|^test_/.test(dbName)) {
    throw new Error(
      `Unsafe test DB name blocked: "${dbName}" must start with "ecommerce_test_" or "test_".`,
    );
  }
};

module.exports = {
  assertSafeTestEnvironment,
  assertSafeTestDbUri,
};
