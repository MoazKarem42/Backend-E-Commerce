const User = require("../models/users.model");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");

const checkUserByEmail = async (email) => {
  const user = await User.findOne({ email });

  if (!user) {
    throw appError.createError(FAIL, "This Email Does Not Exist", 404);
  }

  if (!user.active) {
    throw appError.createError(
      FAIL,
      "This account is deactivated. Please contact support.",
      403,
    );
  }

  return user;
};

module.exports = checkUserByEmail;
