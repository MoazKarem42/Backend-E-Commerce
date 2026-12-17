const slugify = require("slugify");
const Category = require("../../src/models/categories.model");
const SubCategory = require("../../src/models/sub.category.model");
const Brand = require("../../src/models/brands.model");
const Product = require("../../src/models/products.model");

let catalogSeq = 0;

const nextSeq = () => {
  catalogSeq += 1;
  return catalogSeq;
};

// ==========================================

const createCategory = async (overrides = {}) => {
  const seq = nextSeq();
  const name = overrides.name || `Category ${seq}`;
  return Category.create({
    name,
    slug: overrides.slug || slugify(name, { lower: true, trim: true }),
    image: overrides.image ?? "",
    ...overrides,
  });
};

// ==========================================

const createSubCategory = async (overrides = {}) => {
  const seq = nextSeq();
  const category = overrides.category || (await createCategory())._id;
  const name = overrides.name || `SubCategory ${seq}`;
  return SubCategory.create({
    name,
    slug: overrides.slug || slugify(name, { lower: true, trim: true }),
    category,
    ...overrides,
  });
};

// ==========================================

const createBrand = async (overrides = {}) => {
  const seq = nextSeq();
  const name = overrides.name || `Brand ${seq}`;
  return Brand.create({
    name,
    slug: overrides.slug || slugify(name, { lower: true, trim: true }),
    image: overrides.image ?? "",
    ...overrides,
  });
};

// ==========================================

const createProduct = async (overrides = {}) => {
  const seq = nextSeq();
  const category = overrides.category || (await createCategory())._id;
  const subCategory =
    overrides.subCategory || (await createSubCategory({ category }))._id;
  const brand = overrides.brand || (await createBrand())._id;
  const title = overrides.title || `Product ${seq}`;

  return Product.create({
    title,
    slug: overrides.slug || slugify(title, { lower: true, trim: true }),
    description: overrides.description ?? `Description for ${title}`,
    quantity: overrides.quantity ?? 20,
    sold: overrides.sold ?? 0,
    price: overrides.price ?? 1000,
    ...(overrides.priceAfterDiscount !== undefined && {
      priceAfterDiscount: overrides.priceAfterDiscount,
    }),
    availableColors: overrides.availableColors || ["black", "white"],
    imageCover: overrides.imageCover ?? "",
    images: overrides.images || [],
    category,
    subCategory,
    brand,
    ...overrides,
  });
};

module.exports = {
  createCategory,
  createSubCategory,
  createBrand,
  createProduct,
};
