const { Schema, model } = require("mongoose");

const categorySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minLength: [2, "Category Name Must Be 2 Char At least"],
      maxLength: [50, "Category Name Must Be Less Than 50 Char"],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    image: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
);

const Category = model("Category", categorySchema);

module.exports = Category;
