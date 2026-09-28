const { Schema, model, Types } = require("mongoose");

const blogSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minLength: [3, "Blog Title Must Be At Least 3 Characters"],
      maxLength: [150, "Blog Title Must Be Less Than 150 Characters"],
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      minLength: [10, "Blog Description Must Be At Least 10 Characters"],
    },

    category: {
      type: String,
      trim: true,
      default: "General",
    },

    image: {
      type: String,
      default: "",
    },

    author: {
      type: Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

const Blog = model("Blog", blogSchema);

module.exports = Blog;
