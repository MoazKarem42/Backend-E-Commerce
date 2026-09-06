const { Schema, model } = require("mongoose");

const couponSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
      minLength: [2, "Coupon name must be at least 2 characters"],
      maxLength: [50, "Coupon name must be less than 50 characters"],
    },

    expire: {
      type: Date,
      required: true,
    },

    discount: {
      type: Number,
      required: true,
      min: [0, "Discount cannot be negative"],
      max: [100, "Discount cannot exceed 100"],
    },
  },
  {
    timestamps: true,
  },
);

const Coupon = model("Coupon", couponSchema);

module.exports = Coupon;
