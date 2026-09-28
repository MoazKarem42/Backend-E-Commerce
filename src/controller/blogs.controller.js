const asyncErrorWrapper = require("../middlewares/error.middleware");
const { SUCCESS } = require("../utils/http.status");

const {
  getAllBlogsService,
  viewBlogService,
  createBlogService,
  updateBlogService,
  deleteBlogService,
} = require("../services/blogs.service");

//================== GET ALL BLOGS CONTROLLER

const getAllBlogsController = asyncErrorWrapper(async (req, res) => {
  const { blogs, pagination } = await getAllBlogsService(req);

  return res.json({
    status: SUCCESS,
    data: blogs,
    pagination,
  });
});

//================= VIEW BLOG CONTROLLER

const viewBlogController = asyncErrorWrapper(async (req, res) => {
  const blog = await viewBlogService(req);

  return res.json({
    status: SUCCESS,
    data: blog,
  });
});

//================= CREATE BLOG CONTROLLER

const createBlogController = asyncErrorWrapper(async (req, res) => {
  const blog = await createBlogService(req);

  return res.status(201).json({
    status: SUCCESS,
    data: blog,
  });
});

//================= UPDATE BLOG CONTROLLER

const updateBlogController = asyncErrorWrapper(async (req, res) => {
  const blog = await updateBlogService(req);

  return res.json({
    status: SUCCESS,
    data: blog,
  });
});

//================= DELETE BLOG CONTROLLER

const deleteBlogController = asyncErrorWrapper(async (req, res) => {
  const data = await deleteBlogService(req);

  return res.json({
    status: SUCCESS,
    data,
  });
});

module.exports = {
  getAllBlogsController,
  viewBlogController,
  createBlogController,
  updateBlogController,
  deleteBlogController,
};
