class AppError extends Error {
  constructor(statusText, message, statusCode) {
    super(typeof message === "string" ? message : undefined);
    this.statusText = statusText;
    this.message = message;
    this.statusCode = statusCode;

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

const createError = (statusText, message, statusCode) =>
  new AppError(statusText, message, statusCode);

module.exports = {
  AppError,
  createError,
};
