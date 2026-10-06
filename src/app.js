const express = require("express");
const { ERROR } = require("./utils/http.status");
const app = express();
const cors = require("cors");
app.use(cors());
const authRouter = require("./routes/auth.route");
const categoryRouter = require("./routes/categories.route");
const brandRouter = require("./routes/brands.route");
const subCategoryRouter = require("./routes/sub.category.route");
const couponRouter = require("./routes/coupons.route");
const productRouter = require("./routes/products.route");
const reviewRouter = require("./routes/reviews.route");
const userRouter = require("./routes/users.route");
const usersAdmin = require("./routes/users-admin.route");
const cartRouter = require("./routes/carts.route");
const addressRouter = require("./routes/addresses.route");
const wishlistRouter = require("./routes/wishlist.route");
const orderRouter = require("./routes/orders.route");
const paymentRouter = require("./routes/payment.route");
const blogRouter = require("./routes/blogs.route");
const aboutRouter = require("./routes/about.route");
const faqsRouter = require("./routes/faqs.route");
const contactRouter = require("./routes/contact.route");
const settingsRouter = require("./routes/settings.route");

//=============== ALL ROUTES

app.use(express.json());

app.use("/api/auth", authRouter);
app.use("/api/categories", categoryRouter);
app.use("/api/brands", brandRouter);
app.use("/api/sub-categories", subCategoryRouter);
app.use("/api/coupons", couponRouter);
app.use("/api/products", productRouter);
app.use("/api/reviews", reviewRouter);
app.use("/api/users", userRouter);
app.use("/api/admin/users", usersAdmin);
app.use("/api/cart", cartRouter);
app.use("/api/addresses", addressRouter);
app.use("/api/wishlist", wishlistRouter);
app.use("/api/orders", orderRouter);
app.use("/api/blogs", blogRouter);
app.use("/api/about", aboutRouter);
app.use("/api/faqs", faqsRouter);
app.use("/api/contact", contactRouter);
app.use("/api/contacts", contactRouter);
app.use("/api/settings", settingsRouter);
app.use("/api/setting", settingsRouter);
app.use("/api", paymentRouter);

//=============== UN FOUNDED ROUTES
app.use((req, res) => {
  return res.status(404).json({
    status: ERROR,
    message: "This Route Not Found",
  });
});

//===============  CATCH GLOBAL ERRORS
app.use((error, req, res, next) => {
  // console.log(error , "======= Error");

  res.status(error.statusCode || 500).json({
    status: error.statusCode || 500,
    message: error.message,
    statusText: error.statusText || ERROR,
    data: null,
  });
});

module.exports = app;
