const asyncErrorWrapper = require("../../../src/middlewares/error.middleware");
const {
  createMockReq,
  createMockRes,
  createMockNext,
} = require("../../helpers/mock.req.helper");

describe("asyncErrorWrapper", () => {
  it("resolves handler without calling next with an error", async () => {
    const handler = jest.fn().mockResolvedValue("ok");
    const wrapped = asyncErrorWrapper(handler);
    const req = createMockReq();
    const res = createMockRes();
    const next = createMockNext();

    await wrapped(req, res, next);

    expect(handler).toHaveBeenCalledWith(req, res, next);
    expect(next).not.toHaveBeenCalled();
  });

  it("catches rejected promise and forwards error to next", async () => {
    const boom = new Error("Async failure");
    const handler = jest.fn().mockRejectedValue(boom);
    const wrapped = asyncErrorWrapper(handler);
    const req = createMockReq();
    const res = createMockRes();
    const next = createMockNext();

    await wrapped(req, res, next);
    await Promise.resolve();

    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith(boom);
  });
});
