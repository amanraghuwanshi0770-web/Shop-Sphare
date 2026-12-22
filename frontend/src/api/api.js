
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  if (config.data instanceof FormData) {
    delete config.headers["Content-Type"];
  }

  return config;
});


export const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.response?.data?.Message ||
  error?.message ||
  "Something went wrong. Please try again.";

// ================= AUTH =================
export const registerUser = async (data) =>
  (await api.post("/api/v1/auth/register", data)).data;

export const loginUser = async (data) =>
  (await api.post("/api/v1/auth/login", data)).data;

export const getMe = async () =>
  (await api.get("/api/v1/auth/me")).data;


// ================= PRODUCTS =================
export const getProducts = async (page = 1, limit = 10) =>
  (
    await api.get("/api/v1/product/getProducts", {
      params: {
        page,
        limit,
      },
    })
  ).data;
export const getProductById = async (id) =>
  (await api.get(`/api/v1/product/getProduct/${id}`)).data;

export const createProduct = async (data) =>
  (await api.post("/api/v1/product/createproduct", data)).data;

export const updateProduct = async (id, data) =>
  (await api.put(`/api/v1/product/updateProducts/${id}`, data)).data;

export const deleteProduct = async (id) =>
  (await api.delete(`/api/v1/product/deleteProduct/${id}`)).data;


// ================= CATEGORIES =================
export const getCategories = async () =>
  (await api.get("/api/v1/category/")).data;

export const getMainCategories = async () =>
  (await api.get("/api/v1/category/main")).data;

export const getSubcategories = async (id) =>
  (await api.get(`/api/v1/category/${id}/subcategories`)).data;

export const getCategory = async (id) =>
  (await api.get(`/api/v1/category/${id}`)).data;

export const createCategory = async (data) =>
  (await api.post("/api/v1/category/", data)).data;

export const updateCategory = async (id, data) =>
  (await api.put(`/api/v1/category/${id}`, data)).data;

export const deleteCategory = async (id) =>
  (await api.delete(`/api/v1/category/${id}`)).data;



// ================= CART =================
export const getCart = async () =>
  (await api.get("/api/v1/cart/getCart")).data;

export const addToCart = async (product, quantity = 1) =>(
    await api.post("/api/v1/cart/createCart", {
      product,
      quantity,
    })
  ).data;

export const updateCartItem = async (id, product, quantity) => (
    await api.put(`/api/v1/cart/updateCart/${id}`, {
      product,
      quantity,
    })
  ).data;

export const removeCartItem = async (id, product) =>(
    await api.delete(`/api/v1/cart/deleteCart/${id}`, {
      data: { product },
    })
  ).data;


// ================= ORDERS =================
export const createOrder = async (data) =>
  (await api.post("/api/v1/order/createOrder", data)).data;

export const getMyOrders = async () =>
  (await api.get("/api/v1/order/getMyOrders")).data;

// ================= REVIEWS =================
export const getProductReviews = async (id) =>
  (await api.get(`/api/v1/reviwe/${id}`)).data;

export const createReview = async (id, data) =>
  (await api.post(`/api/v1/reviwe/${id}`, data)).data;

export default api;
