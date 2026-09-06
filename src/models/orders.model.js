const { Schema, Types, model } = require("mongoose");

const orderSchema = new Schema(
  {
    user: {
      type: Types.ObjectId,
      ref: "User",
      required: true,
    },

    cartItems: [
      {
        product: {
          type: Types.ObjectId,
          ref: "Product",
          required: true,
        },

        count: {
          type: Number,
          required: true,
          min: [1, "Count must be greater than or equal to 1"],
        },

        color: {
          type: String,
          trim: true,
        },

        price: {
          type: Number,
          required: true,
          min: [0, "Price must be greater than or equal to 0"],
        },
      },
    ],

    shippingAddress: {
      details: {
        type: String,
        required: true,
        trim: true,
      },

      phone: {
        type: String,
        required: true,
        trim: true,
      },

      city: {
        type: String,
        required: true,
        trim: true,
      },

      postalCode: {
        type: String,
        required: true,
        trim: true,
      },
    },

    taxPrice: {
      type: Number,
      default: 0,
      min: [0, "Tax price cannot be negative"],
    },

    shippingPrice: {
      type: Number,
      default: 0,
      min: [0, "Shipping price cannot be negative"],
    },

    totalOrderPrice: {
      type: Number,
      required: true,
      min: [0, "Total order price cannot be negative"],
    },

    paymentMethodType: {
      type: String,
      enum: ["cash", "card"],
      default: "cash",
    },

    isPaid: {
      type: Boolean,
      default: false,
    },

    paidAt: {
      type: Date,
    },

    isCancelled: {
      type: Boolean,
      default: false,
    },
    cancelledAt: {
      type: Date,
    },

    isDelivered: {
      type: Boolean,
      default: false,
    },

    deliveredAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
);

const Order = model("Order", orderSchema);

module.exports = Order;
