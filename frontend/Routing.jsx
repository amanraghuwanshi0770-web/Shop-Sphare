import {Routes,Route} from "react-router-dom";
import Home from "./src/pages/Home";
import About from "./src/pages/About";
import Contact from "./src/pages/Contact";
import Login from "./src/pages/Login";
import Register from "./src/pages/register";
import Products from "./src/pages/Product";
import ProductDetails from "./src/pages/ProductDetails";
import Categories from "./src/pages/Category";
import Cart from "./src/pages/Cart";
import Checkout from "./src/pages/Checkout";
import Orders from "./src/pages/Orders";

import { ProtectedRoute } from "./src/routes/ProtectRoute";
import { AdminRoute } from "./src/routes/AdminRoutes";
import AdminLayout from "./src/adminPenal/AdminLayout";
import AdminDashboard from "./src/adminPenal/AdminDashboard";
import AdminProducts from "./src/adminPenal/AdminProducts";
import AdminCategories from "./src/adminPenal/AdminCategories";

export default function Routing() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/products" element={<Products />} />
      <Route path="/product/:id" element={<ProductDetails />} />
      <Route path="/categories" element={<Categories />} />
      <Route path="/categories/:id" element={<Categories />} />

      <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
      <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
      <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />

      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="categories" element={<AdminCategories />} />
      </Route>

      <Route
        path="*"
        element={
          <main className="container page-section">
            <h1>Page not found</h1>
          </main>
        }
      />
    </Routes>
  );
}
