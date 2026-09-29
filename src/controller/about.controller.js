const asyncErrorWrapper = require("../middlewares/error.middleware");
const { SUCCESS } = require("../utils/http.status");
const {
  getAboutService,
  updateAboutService,
} = require("../services/about.service");

// ========================== GET ABOUT CONTROLLER

const getAboutController = asyncErrorWrapper(async (req, res) => {
  const about = await getAboutService();

  return res.json({
    status: SUCCESS,
    data: about,
  });
});

// ========================== UPDATE ABOUT CONTROLLER

const updateAboutController = asyncErrorWrapper(async (req, res) => {
  const about = await updateAboutService(req);

  return res.json({
    status: SUCCESS,
    data: about,
  });
});

module.exports = {
  getAboutController,
  updateAboutController,
};
