const { Schema, model, Types } = require("mongoose");

const productSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minLength: [2, "Product Title Must Be At Least 2 Characters"],
      maxLength: [50, "Product Title Must Be Less Than 50 Characters"],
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
      trim: true,
      default: "",
    },

    quantity: {
      type: Number,
      required: true,
      min: [0, "Product Quantity Must Be Greater Than Or Equal To 0"],
    },

    sold: {
      type: Number,
      default: 0,
      min: [0, "Sold Quantity Must Be Greater Than Or Equal To 0"],
    },

    price: {
      type: Number,
      required: true,
      min: [1, "Product Price Must Be Greater Than Or Equal To 1"],
    },

    priceAfterDiscount: {
      type: Number,
      min: [1, "Price After Discount Must Be Greater Than Or Equal To 1"],
    },

    availableColors: {
      type: [String],
      default: [],
    },

    imageCover: {
      type: String,
      default: "",
    },

    images: {
      type: [String],
      default: [],
    },

    category: {
      type: Types.ObjectId,
      ref: "Category",
      required: true,
    },

    subCategory: {
      type: Types.ObjectId,
      ref: "SubCategory",
      required: true,
    },

    brand: {
      type: Types.ObjectId,
      ref: "Brand",
      required: true,
    },

    ratingsAverage: {
      type: Number,
      default: 0,
      min: [0, "Minimum Rating Is 0"],
      max: [5, "Maximum Rating Is 5"],
    },

    ratingsQuantity: {
      type: Number,
      default: 0,
      min: [0, "Ratings Quantity Must Be Greater Than Or Equal To 0"],
    },
  },
  {
    timestamps: true,
  },
);

const Product = model("Product", productSchema);

module.exports = Product;
