const { Schema, Types, model } = require("mongoose");

const reviewSchema = new Schema(
  {
    review: {
      type: String,
      trim: true,
      required: true,
      minlength: [3, "Review Must Be More Than 3 Characters"],
    },

    rating: {
      type: Number,
      required: true,
      min: [1, "Rating Must Be Greater Than Or Equal To 1"],
      max: [5, "Rating Must Be Less Than Or Equal To 5"],
    },

    product: {
      type: Types.ObjectId,
      ref: "Product",
      required: true,
    },

    user: {
      type: Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

reviewSchema.index(
  {
    user: 1,
    product: 1,
  },
  {
    unique: true,
  },
);

const Review = model("Review", reviewSchema);

module.exports = Review;
