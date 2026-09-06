# E-Commerce Backend API

A complete E-Commerce backend built with Node.js, Express.js, and MongoDB.

---

## Features

- User Authentication
- User Authorization
- JWT Authentication
- Password Hashing
- Products Management
- Categories Management
- Shopping Cart
- Orders Management
- Reviews and Ratings
- Image Upload
- Error Handling
- Input Validation

---

## Tech Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcryptjs
- Multer
- Cloudinary
- Socket.IO
- Express Validator

---

## Project Structure

```bash
src
│
├── config
│   └── db.js
│
├── controllers
│
├── middlewares
│
├── models
│
├── routes
│
├── services
│
├── utils
│
├── validators
│
├── app.js
│
└── server.js
```

---

## Installation

Clone the repository:

```bash
git clone <repository-url>
```

Install dependencies:

```bash
npm install
```

---

## Environment Variables

Create a `.env` file in the root directory.

```env
DB_URL=

PORT=5000

JWT_SECRET=

CLOUDINARY_CLOUD_NAME=

CLOUDINARY_API_KEY=

CLOUDINARY_API_SECRET=
```

---

## Running the Project

Development mode:

```bash
npm run dev
```

Production mode:

```bash
npm start
```

---

## API Modules

### Authentication

- Register
- Login
- Forgot Password
- Reset Password

### Users

- Get User Profile
- Update User Profile

### Products

- Create Product
- Get All Products
- Get Product By ID
- Update Product
- Delete Product

### Categories

- Create Category
- Get All Categories
- Update Category
- Delete Category

### Cart

- Add To Cart
- Remove From Cart
- Update Quantity

### Orders

- Create Order
- Get Orders
- Update Order Status

### Reviews

- Create Review
- Update Review
- Delete Review

---

## Dependencies

```json
{
  "bcryptjs": "^3.0.3",
  "cloudinary": "^2.10.0",
  "cors": "^2.8.6",
  "dotenv": "^17.4.2",
  "express": "^5.2.1",
  "express-validator": "^7.3.2",
  "jsonwebtoken": "^9.0.3",
  "mongoose": "^9.9.2",
  "multer": "^2.2.0",
  "nodemon": "^3.1.14",
  "socket.io": "^4.8.3"
}
```

---

## Author

**Moaz Karem**