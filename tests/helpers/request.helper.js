const request = require("supertest");

const authHeader = (token) => ({
  Authorization: `Bearer ${token}`,
});

const authRequest = (app, method, url, token) => {
  const req = request(app)[method.toLowerCase()](url);
  if (token) {
    req.set(authHeader(token));
  }
  return req;
};

module.exports = {
  authHeader,
  authRequest,
};
