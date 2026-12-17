const allowedToMiddleware = require("../../../src/middlewares/allowed.middleare");
const { ERROR } = require("../../../src/utils/http.status");
const { ADMIN, MANAGER, USER } = require("../../../src/utils/roles");
const {
  createMockReq,
  createMockRes,
  createMockNext,
} = require("../../helpers/mock.req.helper");

describe("allowedToMiddleware", () => {
  it("calls next exactly once with 403 error when user role is not allowed", () => {
    const middleware = allowedToMiddleware(ADMIN, MANAGER);
    const req = createMockReq({ user: { role: USER } });
    const res = createMockRes();
    const next = createMockNext();

    middleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    const err = next.mock.calls[0][0];
    expect(err.statusCode).toBe(403);
    expect(err.statusText).toBe(ERROR);
    expect(err.message).toBe(
      "Access Denied: Your User Role Does Not Have Permission",
    );
  });

  it("calls next once with no error when user role is allowed", () => {
    const middleware = allowedToMiddleware(ADMIN, MANAGER);
    const req = createMockReq({ user: { role: ADMIN } });
    const res = createMockRes();
    const next = createMockNext();

    middleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith();
  });
});
