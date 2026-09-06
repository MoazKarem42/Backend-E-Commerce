const slugify = require("slugify");
const bcrypt = require("bcryptjs");

const User = require("../models/users.model");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");
const { SALT_ROUNDS } = require("../utils/constants");
const cloudinary = require("../config/cloudinary");

//========================= GET PROFILE INFO SERVICE

const getMyProfileService = async (req) => {
  const user_id = req.user._id;

  const user = await User.findById(user_id);
  if (!user) {
    throw appError.createError(FAIL, "This User Not Found", 404);
  }

  const finalUser = user.toObject();

  delete finalUser.password;
  delete finalUser.__v;

  return finalUser;
};

//========================= UPDATE PROFILE INFO SERVICE

const updateProfileInfoService = async (req) => {
  const user_id = req.user._id;

  const user = await User.findById(user_id);
  if (!user) {
    throw appError.createError(FAIL, "This User Not Found", 404);
  }

  const { name, email, phone } = req.body;

  if (name) {
    user.name = name;
    user.slug = slugify(name, { lower: true, trim: true });
  }

  if (email && email !== user.email) {
    const emailExists = await User.findOne({ email });
    if (emailExists) {
      throw appError.createError(FAIL, "Email Already In Use", 409);
    }
    user.email = email;
  }

  if (phone && phone !== user.phone) {
    const phoneExists = await User.findOne({ phone });
    if (phoneExists) {
      throw appError.createError(FAIL, "Phone Already In Use", 409);
    }
    user.phone = phone;
  }

  if (req.file) {
    const uploadedImage = await cloudinary.uploader.upload(req.file.path);
    user.profileImg = uploadedImage.secure_url;
  }

  await user.save();

  const finalUser = user.toObject();
  delete finalUser.password;
  delete finalUser.__v;

  return finalUser;
};

//========================= CHANGE PASSWORD SERVICE

const changePasswordService = async (req) => {
  const { password, newPassword } = req.body;
  const user_id = req.user._id;

  const user = await User.findById(user_id);
  if (!user) {
    throw appError.createError(FAIL, "This User Not Found", 404);
  }

  const matchedPassword = await bcrypt.compare(password, user.password);

  if (!matchedPassword) {
    throw appError.createError(FAIL, "Current Password Is Incorrect", 401);
  }

  const isSamePassword = await bcrypt.compare(newPassword, user.password);
  if (isSamePassword) {
    throw appError.createError(
      FAIL,
      "New Password Must Be Different From Current Password",
      400,
    );
  }

  const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);

  user.password = hashedPassword;
  user.passwordChangedAt = Date.now();

  await user.save();

  return { message: "Your Password Changed Successfully" };
};

//========================= SOFT DELETE ACCOUNT SERVICE

const deleteAccountService = async (req) => {
  const user_id = req.user._id;

  const user = await User.findById(user_id);
  if (!user) {
    throw appError.createError(FAIL, "This User Not Found", 404);
  }

  user.active = false;

  await user.save();

  return { message: "Account Deactivated Successfully" };
};

module.exports = {
  getMyProfileService,
  updateProfileInfoService,
  changePasswordService,
  deleteAccountService,
};
