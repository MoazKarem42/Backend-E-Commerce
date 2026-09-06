const { Schema, Types, model } = require("mongoose");

const cartSchema = new Schema(
  {
    products: [
      {
        product: {
          type: Types.ObjectId,
          ref: "Product",
          required: true,
        },

        quantity: {
          type: Number,
          required: true,
          default: 1,
          min: [1, "Quantity must be greater than or equal to 1"],
        },

        price: {
          type: Number,
          required: true,
          min: [0, "Price must be greater than or equal to 0"],
        },
        color: {
          type: String,
        },
      },
    ],

    totalCartPrice: {
      type: Number,
      default: 0,
      min: [0, "Total cart price must be greater than or equal to 0"],
    },

    totalPriceAfterDiscount: {
      type: Number,
      default: 0,
    },
    cartOwner: {
      type: Types.ObjectId,
      ref: "User",
      required: true,
    },

    coupon: {
      type: Types.ObjectId,
      ref: "Coupon",
    },
  },
  {
    timestamps: true,
  },
);

const Cart = model("Cart", cartSchema);

module.exports = Cart;
