const { Types } = require("mongoose");
const Review = require("../../../src/models/reviews.model");
const Product = require("../../../src/models/products.model");
const updateProductRatings = require("../../../src/utils/update.product.rating");

jest.mock("../../../src/models/reviews.model");
jest.mock("../../../src/models/products.model");

describe("updateProductRatings", () => {
  const productId = new Types.ObjectId().toString();

  it("updates ratingsAverage and ratingsQuantity when reviews exist", async () => {
    Review.aggregate.mockResolvedValue([{ _id: productId, avgRating: 4.5, count: 4 }]);
    Product.findByIdAndUpdate.mockResolvedValue({});

    await updateProductRatings(productId);

    expect(Review.aggregate).toHaveBeenCalledTimes(1);
    expect(Product.findByIdAndUpdate).toHaveBeenCalledWith(productId, {
      ratingsAverage: 4.5,
      ratingsQuantity: 4,
    });
  });

  it("resets ratingsAverage and ratingsQuantity to 0 when no reviews exist", async () => {
    Review.aggregate.mockResolvedValue([]);
    Product.findByIdAndUpdate.mockResolvedValue({});

    await updateProductRatings(productId);

    expect(Product.findByIdAndUpdate).toHaveBeenCalledWith(productId, {
      ratingsAverage: 0,
      ratingsQuantity: 0,
    });
  });
});
