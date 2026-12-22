import { useEffect, useState } from "react";
import {
  getProducts,
  getCategories,
  createProduct,
  updateProduct,
  deleteProduct,
  getErrorMessage,
} from "../api/api";
import Loader from "../components/Loader";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  stock: "",
  category: "",
};

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
  });

  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadData = async (page = pagination.currentPage) => {
    setError("");
    try {
      const [productData, categoryData] = await Promise.all([
        getProducts(page, 10),
        getCategories(),
      ]);

      setProducts(productData.products || []);
      setPagination(
        productData.pagination || {
          currentPage: page,
          totalPages: 1,
        }
      );
      setCategories(
        Array.isArray(categoryData)
          ? categoryData
          : categoryData.categories || []
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(pagination.currentPage);
  }, [pagination.currentPage]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setImageFile(null);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      let payload;
      if (imageFile) {
        payload = new FormData();
        payload.append("name", form.name.trim());
        payload.append("description", form.description.trim());
        payload.append("price", Number(form.price));
        payload.append("stock", Number(form.stock));
        payload.append("category", form.category);
        payload.append("image", imageFile);
      } else {
        payload = {
          name: form.name.trim(),
          description: form.description.trim(),
          price: Number(form.price),
          stock: Number(form.stock),
          category: form.category,
        };
      }

      if (editingId) {
        await updateProduct(editingId, payload);
        setMessage("Product updated successfully");
      } else {
        await createProduct(payload);
        setMessage("Product created successfully");
      }

      resetForm();
      await loadData(pagination.currentPage);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (product) => {
    setEditingId(product._id);
    setForm({
      name: product.name || "",
      description: product.description || "",
      price: product.price ?? "",
      stock: product.stock ?? "",
      category: product.category || "",
    });
    setImageFile(null);
    setError("");
    setMessage("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    setError("");
    setMessage("");
    try {
      await deleteProduct(id);
      setMessage("Product deleted successfully");
      await loadData(pagination.currentPage);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <Loader />;

  return (
    <section style={{ display: "grid", gap: "2rem" }}>
      <form className="checkout-card" onSubmit={handleSubmit}>
        <h2>{editingId ? "Edit Product" : "Add Product"}</h2>
        {error && <p className="error-message">{error}</p>}
        {message && <p className="in-stock">{message}</p>}

        <label>
          Name
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Description
          <textarea
            name="description"
            rows={3}
            value={form.description}
            onChange={handleChange}
            required
          />
        </label>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
          <label>
            Price
            <input
              name="price"
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Stock
            <input
              name="stock"
              type="number"
              min="0"
              step="1"
              value={form.stock}
              onChange={handleChange}
              required
            />
          </label>
        </div>

        <label>
          Category
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            required
          >
            <option value="">Select a category</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Image (optional)
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImageFile(e.target.files?.[0] || null)}
          />
        </label>

        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button className="button button-dark" disabled={saving}>
            {saving
              ? "Saving..."
              : editingId
              ? "Update Product"
              : "Create Product"}
          </button>
          {editingId && (
            <button type="button" className="text-button" onClick={resetForm}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div>
        <h2>All Products ({products.length})</h2>
        {products.length === 0 ? (
          <p className="muted">No products yet.</p>
        ) : (
          products.map((product) => (
            <article className="order-card" key={product._id}>
              <div className="order-head">
                <b>{product.name}</b>
                <span className="status-pill">${product.price}</span>
              </div>
              <p className="muted">
                Category: {product.category} · Stock: {product.stock}
              </p>
              <p className="muted">{product.description}</p>
              <div style={{ display: "flex", gap: "1rem" }}>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => handleEdit(product)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => handleDelete(product._id)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))
        )}

        {pagination.totalPages > 1 && (
          <div className="pagination">
            <button
              type="button"
              disabled={pagination.currentPage === 1}
              onClick={() =>
                setPagination((prev) => ({
                  ...prev,
                  currentPage: prev.currentPage - 1,
                }))
              }
            >
              Previous
            </button>
            <span>
              {pagination.currentPage} of {pagination.totalPages}
            </span>
            <button
              type="button"
              disabled={pagination.currentPage === pagination.totalPages}
              onClick={() =>
                setPagination((prev) => ({
                  ...prev,
                  currentPage: prev.currentPage + 1,
                }))
              }
            >
              Next
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default AdminProducts;
