const { Types } = require("mongoose");
const Product = require("../../../src/models/products.model");
const {
  getAllProductsService,
  updateProductService,
} = require("../../../src/services/products.service");
const { createMockReq } = require("../../helpers/mock.req.helper");

jest.mock("../../../src/models/products.model");

describe("products.service (filter, pagination, and ref validation)", () => {
  const validCategoryId = new Types.ObjectId().toString();
  const validBrandId = new Types.ObjectId().toString();
  const validProductId = new Types.ObjectId().toString();

  describe("getAllProductsService", () => {
    it("throws 400 when category filter is not a valid ObjectId", async () => {
      const req = createMockReq({ query: { category: "invalid-id" } });

      await expect(getAllProductsService(req)).rejects.toMatchObject({
        statusCode: 400,
        message: "Invalid Category Id",
      });
    });

    it("throws 400 when brand filter is not a valid ObjectId", async () => {
      const req = createMockReq({ query: { brand: "invalid-id" } });

      await expect(getAllProductsService(req)).rejects.toMatchObject({
        statusCode: 400,
        message: "Invalid Brand Id",
      });
    });

    it("builds combined category, brand, price range, search filters and computes pagination", async () => {
      const skipMock = jest.fn().mockResolvedValue([{ title: "Pro Phone" }]);
      const limitMock = jest.fn().mockReturnValue({ skip: skipMock });
      Product.countDocuments.mockResolvedValue(25);
      Product.find.mockReturnValue({ limit: limitMock });

      const req = createMockReq({
        query: {
          category: validCategoryId,
          brand: validBrandId,
          minPrice: "100",
          maxPrice: "500",
          search: "Pro",
          page: "2",
          limit: "10",
        },
      });

      const result = await getAllProductsService(req);

      expect(Product.countDocuments).toHaveBeenCalledWith({
        category: validCategoryId,
        brand: validBrandId,
        price: { $gte: 100, $lte: 500 },
        title: { $regex: "Pro", $options: "i" },
      });
      expect(limitMock).toHaveBeenCalledWith(10);
      expect(skipMock).toHaveBeenCalledWith(10);
      expect(result.pagination).toEqual({
        count: 25,
        page: 2,
        limit: 10,
        totalPages: 3,
      });
    });
  });

  describe("updateProductService", () => {
    it("throws 400 when a reference field update contains an invalid ObjectId", async () => {
      Product.findById.mockResolvedValue({ _id: validProductId, save: jest.fn() });
      const req = createMockReq({
        params: { product_id: validProductId },
        body: { category: "bad-category-id" },
      });

      await expect(updateProductService(req)).rejects.toMatchObject({
        statusCode: 400,
        message: "Invalid category Id",
      });
    });
  });
});
