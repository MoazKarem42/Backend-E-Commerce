const { Types } = require("mongoose");
const slugify = require("slugify");

const Blog = require("../models/blogs.model");
const appError = require("../utils/app.error");
const { FAIL } = require("../utils/http.status");
const { DEFAULT_PAGINATION } = require("../utils/constants");
const cloudinary = require("../config/cloudinary");

//================== GET ALL BLOGS SERVICE

const getAllBlogsService = async (req) => {
  const params = req.query;
  const search = params.search;
  const category = params.category;
  const limit = Number(params.limit) || DEFAULT_PAGINATION.limit;
  const page = Number(params.page) || DEFAULT_PAGINATION.page;
  const skip = (page - 1) * limit;

  const filter = {};

  if (search) {
    filter.title = {
      $regex: search,
      $options: "i",
    };
  }

  if (category) {
    filter.category = {
      $regex: category,
      $options: "i",
    };
  }

  const [totalBlogs, blogs] = await Promise.all([
    Blog.countDocuments(filter),
    Blog.find(filter, { __v: false })
      .populate("author", "name email profileImg")
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip),
  ]);

  const totalPages = Math.ceil(totalBlogs / limit);

  return {
    blogs,
    pagination: {
      count: totalBlogs,
      page,
      limit,
      totalPages,
    },
  };
};

//================= VIEW BLOG SERVICE

const viewBlogService = async (req) => {
  const { blog_id } = req.params;

  const query = Types.ObjectId.isValid(blog_id)
    ? { _id: blog_id }
    : { slug: blog_id };

  const blog = await Blog.findOne(query).populate(
    "author",
    "name email profileImg",
  );

  if (!blog) {
    throw appError.createError(FAIL, "Blog Not Found", 404);
  }

  return blog;
};

//================= CREATE BLOG SERVICE

const createBlogService = async (req) => {
  const { title, description, category } = req.body;
  const author = req.user._id;

  const slug = slugify(title, {
    lower: true,
    trim: true,
  });

  const existingBlog = await Blog.findOne({ slug });

  if (existingBlog) {
    throw appError.createError(
      FAIL,
      "Blog With This Title Already Exists",
      409,
    );
  }

  let blogImage = "";

  if (req.file) {
    const uploadedImage = await cloudinary.uploader.upload(req.file.path);
    blogImage = uploadedImage.secure_url;
  }

  const newBlog = new Blog({
    title,
    slug,
    description,
    category: category || "General",
    image: blogImage,
    author,
  });

  await newBlog.save();
  const blog = newBlog.toObject();
  delete blog.__v;

  return blog;
};

//================= UPDATE BLOG SERVICE

const updateBlogService = async (req) => {
  const { blog_id } = req.params;

  if (!Types.ObjectId.isValid(blog_id)) {
    throw appError.createError(FAIL, "Invalid Blog Id", 400);
  }

  const blog = await Blog.findById(blog_id);

  if (!blog) {
    throw appError.createError(FAIL, "Blog Not Found", 404);
  }

  const { title, description, category } = req.body;

  if (title && title !== blog.title) {
    const slug = slugify(title, { lower: true, trim: true });
    const existingBlog = await Blog.findOne({
      slug,
      _id: { $ne: blog_id },
    });

    if (existingBlog) {
      throw appError.createError(
        FAIL,
        "Blog With This Title Already Exists",
        409,
      );
    }

    blog.title = title;
    blog.slug = slug;
  }

  if (description) {
    blog.description = description;
  }

  if (category) {
    blog.category = category;
  }

  if (req.file) {
    const uploadedImage = await cloudinary.uploader.upload(req.file.path);
    blog.image = uploadedImage.secure_url;
  }

  await blog.save();

  return blog;
};

//================= DELETE BLOG SERVICE

const deleteBlogService = async (req) => {
  const { blog_id } = req.params;

  if (!Types.ObjectId.isValid(blog_id)) {
    throw appError.createError(FAIL, "Invalid Blog Id", 400);
  }

  const blog = await Blog.findByIdAndDelete(blog_id);

  if (!blog) {
    throw appError.createError(FAIL, "Blog Not Found", 404);
  }

  return { message: "Blog Deleted Successfully" };
};

module.exports = {
  getAllBlogsService,
  viewBlogService,
  createBlogService,
  updateBlogService,
  deleteBlogService,
};
