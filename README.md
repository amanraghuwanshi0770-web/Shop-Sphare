# 🛍️ ShopSphere – MERN Stack E-Commerce Website

**ShopSphere** is a modern full-stack e-commerce web application built using the MERN Stack (MongoDB, Express.js, React.js, and Node.js).

It provides an online shopping experience where users can explore products, manage their accounts, and shop online. It also includes backend functionality for managing products and categories.

## 🚀 Features

### 👤 User Features
- User Registration and Login
- Secure Authentication using JWT
- Browse Products
- View Product Details
- Product Categories
- Product Reviews and Ratings
- Responsive User Interface

### 🔐 Admin Features
- Admin Authentication
- Admin Dashboard
- Add, Update and Delete Products
- Category Management
- Manage Main Categories and Subcategories
- Upload Product and Category Images
- Manage Product Stock

### ⚙️ Backend Features
- RESTful API Architecture
- MongoDB Database Integration
- JWT Authentication
- Protected Routes
- Admin Authorization
- Error Handling
- CRUD Operations

## 🛠️ Tech Stack

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Axios
- React Router DOM

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcrypt.js

### Tools
- Git & GitHub
- VS Code
- Postman
- MongoDB Atlas

## 📁 Project Structure

```text
ShopSphere/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── api/
│   │   └── App.jsx
│   │
│   └── package.json
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## 💻 Installation and Setup

### 1. Clone Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

```bash
cd ShopSphere
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Start backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside frontend:

```env
VITE_API_URL=http://localhost:5000
```

Start frontend:

```bash
npm run dev
```

## 🌐 Application URLs

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:5000 |

## 🔒 Environment Variables

Never upload your `.env` file to GitHub.

Keep MongoDB credentials and JWT secrets private.

## 🎯 Project Objective

The main objective of ShopSphere is to develop a complete e-commerce application using the MERN Stack while learning frontend development, backend API development, database management, authentication, and full-stack integration.

## 👨‍💻 Developer

**Developed by:** Aman raghuwanshi

**Project Name:** ShopSphere

**Technology:** MERN Stack

---

⭐ If you like this project, don't forget to give it a star!
