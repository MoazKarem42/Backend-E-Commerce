const About = require("../models/about.model");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");

//================ GET ABOUT SERVICE

const getAboutService = async () => {
  const about = await About.findOne();

  if (!about) {
    throw appError.createError(FAIL, "About Page Content Not Set Yet", 404);
  }

  return about;
};

//================ UPDATE ABOUT SERVICE

const updateAboutService = async (req) => {
  const { title, content } = req.body;

  const about = await About.findOneAndUpdate(
    {},
    { title, content },
    { new: true, upsert: true, runValidators: true }
  );

  return about;
};

module.exports = {
  getAboutService,
  updateAboutService,
};
