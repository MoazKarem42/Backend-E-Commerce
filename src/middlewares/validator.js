const { validationResult } = require("express-validator");
const { FAIL } = require("../utils/http.status");
const appError = require("../utils/app.error");

const validateMiddleware = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return next(appError.createError(FAIL, errors.array(), 400));
  next();
};

module.exports = validateMiddleware;
