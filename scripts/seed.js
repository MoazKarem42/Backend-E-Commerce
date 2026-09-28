require("dotenv").config();
const mongoose = require("mongoose");

const Category = require("../src/models/categories.model");
const SubCategory = require("../src/models/sub.category.model");
const Brand = require("../src/models/brands.model");
const Product = require("../src/models/products.model");

const seedData = async () => {
  try {
    await mongoose.connect(process.env.DB_URL);
    console.log("Connected to DB");

    await Category.deleteMany();
    await SubCategory.deleteMany();
    await Brand.deleteMany();
    await Product.deleteMany();

    const categories = await Category.insertMany([
      {
        name: "Mobiles",
        slug: "mobiles",
        image: "https://picsum.photos/id/1/400",
      },
      {
        name: "Laptops",
        slug: "laptops",
        image: "https://picsum.photos/id/2/400",
      },
      {
        name: "Accessories",
        slug: "accessories",
        image: "https://picsum.photos/id/3/400",
      },
    ]);

    const subCategories = await SubCategory.insertMany([
      { name: "Smartphones", slug: "smartphones", category: categories[0]._id },
      { name: "Tablets", slug: "tablets", category: categories[0]._id },
      {
        name: "Gaming Laptops",
        slug: "gaming-laptops",
        category: categories[1]._id,
      },
      { name: "Ultrabooks", slug: "ultrabooks", category: categories[1]._id },
      { name: "Headphones", slug: "headphones", category: categories[2]._id },
    ]);

    const brands = await Brand.insertMany([
      {
        name: "Apple",
        slug: "apple",
        image: "https://picsum.photos/id/10/400",
      },
      {
        name: "Samsung",
        slug: "samsung",
        image: "https://picsum.photos/id/11/400",
      },
      { name: "Sony", slug: "sony", image: "https://picsum.photos/id/12/400" },
      { name: "Dell", slug: "dell", image: "https://picsum.photos/id/13/400" },
    ]);

    const products = [
      {
        title: "iPhone 15 Pro Max",
        slug: "iphone-15-pro-max",
        description:
          "Apple flagship phone with A17 Pro chip and titanium design",
        quantity: 50,
        sold: 12,
        price: 45000,
        priceAfterDiscount: 42500,
        availableColors: ["black", "white", "blue"],
        imageCover: "https://picsum.photos/id/100/600",
        images: [
          "https://picsum.photos/id/101/600",
          "https://picsum.photos/id/102/600",
        ],
        category: categories[0]._id,
        subCategory: subCategories[0]._id,
        brand: brands[0]._id,
        ratingsAverage: 4.7,
        ratingsQuantity: 89,
      },
      {
        title: "Samsung Galaxy S24 Ultra",
        slug: "samsung-galaxy-s24-ultra",
        description: "Latest Samsung flagship with S Pen and 200MP camera",
        quantity: 40,
        sold: 20,
        price: 38000,
        priceAfterDiscount: 35000,
        availableColors: ["black", "green", "violet"],
        imageCover: "https://picsum.photos/id/103/600",
        images: ["https://picsum.photos/id/104/600"],
        category: categories[0]._id,
        subCategory: subCategories[0]._id,
        brand: brands[1]._id,
        ratingsAverage: 4.5,
        ratingsQuantity: 65,
      },
      {
        title: "iPad Pro 12.9",
        slug: "ipad-pro-12-9",
        description: "Apple's most powerful tablet with M2 chip",
        quantity: 30,
        sold: 8,
        price: 32000,
        availableColors: ["silver", "space gray"],
        imageCover: "https://picsum.photos/id/105/600",
        images: ["https://picsum.photos/id/106/600"],
        category: categories[0]._id,
        subCategory: subCategories[1]._id,
        brand: brands[0]._id,
        ratingsAverage: 4.8,
        ratingsQuantity: 42,
      },
      {
        title: "Samsung Galaxy Tab S9",
        slug: "samsung-galaxy-tab-s9",
        description: "Premium Android tablet with AMOLED display",
        quantity: 25,
        sold: 5,
        price: 22000,
        priceAfterDiscount: 19999,
        availableColors: ["gray", "beige"],
        imageCover: "https://picsum.photos/id/107/600",
        images: ["https://picsum.photos/id/108/600"],
        category: categories[0]._id,
        subCategory: subCategories[1]._id,
        brand: brands[1]._id,
        ratingsAverage: 4.3,
        ratingsQuantity: 18,
      },
      {
        title: "Dell Alienware x16",
        slug: "dell-alienware-x16",
        description: "High-performance gaming laptop with RTX 4080",
        quantity: 15,
        sold: 3,
        price: 95000,
        availableColors: ["black"],
        imageCover: "https://picsum.photos/id/109/600",
        images: [
          "https://picsum.photos/id/110/600",
          "https://picsum.photos/id/111/600",
        ],
        category: categories[1]._id,
        subCategory: subCategories[2]._id,
        brand: brands[3]._id,
        ratingsAverage: 4.6,
        ratingsQuantity: 27,
      },
      {
        title: "Dell XPS 13",
        slug: "dell-xps-13",
        description: "Compact ultrabook with stunning InfinityEdge display",
        quantity: 20,
        sold: 10,
        price: 55000,
        priceAfterDiscount: 51000,
        availableColors: ["silver", "black"],
        imageCover: "https://picsum.photos/id/112/600",
        images: ["https://picsum.photos/id/113/600"],
        category: categories[1]._id,
        subCategory: subCategories[3]._id,
        brand: brands[3]._id,
        ratingsAverage: 4.4,
        ratingsQuantity: 33,
      },
      {
        title: "MacBook Air M3",
        slug: "macbook-air-m3",
        description: "Apple's thinnest and lightest laptop with M3 chip",
        quantity: 35,
        sold: 22,
        price: 62000,
        availableColors: ["silver", "midnight", "starlight"],
        imageCover: "https://picsum.photos/id/114/600",
        images: [
          "https://picsum.photos/id/115/600",
          "https://picsum.photos/id/116/600",
        ],
        category: categories[1]._id,
        subCategory: subCategories[3]._id,
        brand: brands[0]._id,
        ratingsAverage: 4.9,
        ratingsQuantity: 101,
      },
      {
        title: "Sony WH-1000XM5",
        slug: "sony-wh-1000xm5",
        description: "Industry-leading noise canceling headphones",
        quantity: 60,
        sold: 45,
        price: 12000,
        priceAfterDiscount: 10500,
        availableColors: ["black", "silver"],
        imageCover: "https://picsum.photos/id/117/600",
        images: ["https://picsum.photos/id/118/600"],
        category: categories[2]._id,
        subCategory: subCategories[4]._id,
        brand: brands[2]._id,
        ratingsAverage: 4.7,
        ratingsQuantity: 76,
      },
      {
        title: "AirPods Pro 2",
        slug: "airpods-pro-2",
        description:
          "Apple's premium wireless earbuds with active noise cancellation",
        quantity: 80,
        sold: 60,
        price: 9500,
        availableColors: ["white"],
        imageCover: "https://picsum.photos/id/119/600",
        images: ["https://picsum.photos/id/120/600"],
        category: categories[2]._id,
        subCategory: subCategories[4]._id,
        brand: brands[0]._id,
        ratingsAverage: 4.6,
        ratingsQuantity: 92,
      },
      {
        title: "Samsung Galaxy Buds2 Pro",
        slug: "samsung-galaxy-buds2-pro",
        description: "High-fidelity wireless earbuds with intelligent ANC",
        quantity: 45,
        sold: 15,
        price: 6500,
        priceAfterDiscount: 5800,
        availableColors: ["black", "white", "purple"],
        imageCover: "https://picsum.photos/id/121/600",
        images: ["https://picsum.photos/id/122/600"],
        category: categories[2]._id,
        subCategory: subCategories[4]._id,
        brand: brands[1]._id,
        ratingsAverage: 4.2,
        ratingsQuantity: 29,
      },
    ];

    await Product.insertMany(products);

    console.log(
      `Seed complete: ${categories.length} categories, ${subCategories.length} sub-categories, ${brands.length} brands, ${products.length} products`,
    );
    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exit(1);
  }
};

seedData();
