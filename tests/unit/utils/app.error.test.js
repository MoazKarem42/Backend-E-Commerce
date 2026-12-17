const appError = require("../../../src/utils/app.error");
const { FAIL, ERROR } = require("../../../src/utils/http.status");

describe("appError utility", () => {
  it("creates independent Error instances without mutating previous errors", () => {
    const first = appError.createError(FAIL, "Not Found", 404);
    const second = appError.createError(ERROR, "Server Failure", 500);

    expect(first).not.toBe(second);
    expect(first).toBeInstanceOf(Error);
    expect(first).toBeInstanceOf(appError.AppError);
    expect(first.statusText).toBe(FAIL);
    expect(first.message).toBe("Not Found");
    expect(first.statusCode).toBe(404);

    expect(second.statusText).toBe(ERROR);
    expect(second.message).toBe("Server Failure");
    expect(second.statusCode).toBe(500);
  });

  it("preserves array validation messages without string coercion", () => {
    const errors = [{ field: "email", msg: "Invalid Email" }];

    const err = appError.createError(FAIL, errors, 400);

    expect(Array.isArray(err.message)).toBe(true);
    expect(err.message).toEqual(errors);
    expect(err.statusCode).toBe(400);
  });
});
