const asyncErrorWrapper = require("../middlewares/error.middleware");
const { SUCCESS } = require("../utils/http.status");

const {
  getMyProfileService,
  updateProfileInfoService,
  changePasswordService,
  deleteAccountService,
} = require("../services/users.service");

//========================= GET PROFILE INFO CONTROLLER

const getMyProfileController = asyncErrorWrapper(async (req, res) => {
  const user = await getMyProfileService(req);

  return res.json({ status: SUCCESS, data: user });
});

//========================= UPDATE PROFILE INFO CONTROLLER

const updateProfileInfoController = asyncErrorWrapper(async (req, res) => {
  const user = await updateProfileInfoService(req);

  return res.json({ status: SUCCESS, data: user });
});

//========================= CHANGE PASSWORD CONTROLLER

const changePasswordController = asyncErrorWrapper(async (req, res) => {
  const data = await changePasswordService(req);

  return res.json({ status: SUCCESS, data });
});

//========================= SOFT DELETE ACCOUNT CONTROLLER

const deleteAccountController = asyncErrorWrapper(async (req, res) => {
  const data = await deleteAccountService(req);

  return res.json({ status: SUCCESS, data });
});

module.exports = {
  getMyProfileController,
  updateProfileInfoController,
  changePasswordController,
  deleteAccountController,
};
