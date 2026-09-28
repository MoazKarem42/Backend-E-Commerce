const express = require("express");
const router = express.Router();

const {
  getAllBlogsController,
  viewBlogController,
  createBlogController,
  updateBlogController,
  deleteBlogController,
} = require("../controller/blogs.controller");

const validateMiddleware = require("../middlewares/validator");
const {
  createBlogValidator,
  updateBlogValidator,
} = require("../validators/blogs.validator");

const upload = require("../middlewares/upload.middleware");
const verifyTokenMiddleware = require("../middlewares/verify.token.middleware");
const allowedToMiddleware = require("../middlewares/allowed.middleare");
const { ADMIN, MANAGER } = require("../utils/roles");

//==============================

router
  .route("/")
  .get(getAllBlogsController)
  .post(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    upload.single("image"),
    createBlogValidator,
    validateMiddleware,
    createBlogController,
  );

router
  .route("/:blog_id")
  .get(viewBlogController)
  .patch(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    upload.single("image"),
    updateBlogValidator,
    validateMiddleware,
    updateBlogController,
  )
  .delete(
    verifyTokenMiddleware,
    allowedToMiddleware(ADMIN, MANAGER),
    deleteBlogController,
  );

module.exports = router;
