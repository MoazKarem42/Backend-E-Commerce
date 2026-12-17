const { validationResult } = require("express-validator");
const validateMiddleware = require("../../../src/middlewares/validator");
const { FAIL } = require("../../../src/utils/http.status");
const {
  createMockReq,
  createMockRes,
  createMockNext,
} = require("../../helpers/mock.req.helper");

jest.mock("express-validator", () => ({
  validationResult: jest.fn(),
}));

describe("validateMiddleware", () => {
  it("calls next with no error when validationResult is empty", () => {
    validationResult.mockReturnValue({
      isEmpty: () => true,
      array: () => [],
    });
    const req = createMockReq();
    const res = createMockRes();
    const next = createMockNext();

    validateMiddleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith();
  });

  it("calls next with 400 FAIL error containing errors array when validation fails", () => {
    const errorsList = [{ path: "email", msg: "Invalid Email" }];
    validationResult.mockReturnValue({
      isEmpty: () => false,
      array: () => errorsList,
    });
    const req = createMockReq();
    const res = createMockRes();
    const next = createMockNext();

    validateMiddleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    const err = next.mock.calls[0][0];
    expect(err.statusCode).toBe(400);
    expect(err.statusText).toBe(FAIL);
    expect(err.message).toEqual(errorsList);
  });
});
